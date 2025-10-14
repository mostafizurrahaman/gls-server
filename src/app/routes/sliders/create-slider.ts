import express from "express";
import { catchAsync, validateZodSchema } from "../../utils";
import { auth } from "../../middlewares/auth";
import { createHeroSliderSchema, createHeroSliderType } from "../../schemas";
import { db } from "../../db";
import { heroSlidersTable, usersTable } from "../../db/schemas";
import { and, eq, gte, sql } from "drizzle-orm";
import status from "http-status";
import AppError from "../../classes/AppError";

const createSliderRoute = express.Router();

createSliderRoute.post(
  "/",
  // auth(["superadmin", "admin"]),
  validateZodSchema(createHeroSliderSchema),
  catchAsync(async (req, res) => {
    const {
      title,
      subtitle,
      imageUrl,
      orderNumber,
      buttonUrl,
      buttonText,
      isActive = true,
    } = req.body as createHeroSliderType;

    // Get current user from auth middleware
    const currentUserId = req.user?.id;

    // Start transaction for atomic operations
    const result = await db.transaction(async (tx) => {
      // Check if user exists (if userId provided)
      if (currentUserId) {
        const [user] = await tx
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, currentUserId))
          .limit(1);

        if (!user) {
          throw new AppError(status.NOT_FOUND, "User not found");
        }
      }

      // Get maximum order number if not provided
      let finalOrderNumber = orderNumber;

      if (!finalOrderNumber) {
        const [maxOrder] = await tx
          .select({
            max: sql<number>`COALESCE(MAX(${heroSlidersTable.orderNumber}), 0)`,
          })
          .from(heroSlidersTable)
          .where(eq(heroSlidersTable.isActive, true));

        finalOrderNumber = (maxOrder?.max || 0) + 1;
      } else {
        // Shift existing sliders if order number conflicts
        // Lock rows for update to prevent race conditions
        const existingSliders = await tx
          .select({
            id: heroSlidersTable.id,
            orderNumber: heroSlidersTable.orderNumber,
          })
          .from(heroSlidersTable)
          .where(
            and(
              gte(heroSlidersTable.orderNumber, finalOrderNumber),
              eq(heroSlidersTable.isActive, true)
            )
          )
          .for("update");

        // Shift sliders in reverse order to avoid unique constraint violations
        if (existingSliders.length > 0) {
          const sortedSliders = existingSliders.sort(
            (a, b) => b.orderNumber - a.orderNumber
          );

          for (const slider of sortedSliders) {
            await tx
              .update(heroSlidersTable)
              .set({
                orderNumber: slider.orderNumber + 1,
                updatedAt: new Date(),
              })
              .where(eq(heroSlidersTable.id, slider.id));
          }
        }
      }

      // Create new slider
      const [newSlider] = await tx
        .insert(heroSlidersTable)
        .values({
          title,
          subtitle,
          imageUrl,
          orderNumber: finalOrderNumber,
          buttonUrl,
          buttonText,
          isActive,
          userId: currentUserId,
          modifiedBy: currentUserId,
        })
        .returning();

      return newSlider;
    });

    res.status(status.CREATED).json({
      success: true,
      message: "Slider created successfully",
      data: result,
    });
  })
);

export default createSliderRoute;
