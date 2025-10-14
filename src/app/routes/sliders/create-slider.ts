// src/app/routes/sliders/create-slider.ts
import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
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
  auth, // Require authentication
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

    const currentUserId = req.user?.id || null;

    // 1. (Optional) Check if creating user exists
    if (currentUserId) {
      const [user] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, currentUserId))
        .limit(1);

      if (!user) {
        throw new AppError(status.NOT_FOUND, "User not found");
      }
    }

    // 2. Handle slider creation with transaction
    const result = await db.transaction(async (tx) => {
      let finalOrderNumber = orderNumber;

      // Determine the order number
      if (finalOrderNumber === undefined) {
        // If no order is specified, place it at the end
        const [maxOrder] = await tx
          .select({
            max: sql<number>`COALESCE(MAX(${heroSlidersTable.orderNumber}), 0)`,
          })
          .from(heroSlidersTable)
          .where(eq(heroSlidersTable.isActive, true));

        finalOrderNumber = (maxOrder?.max || 0) + 1;
      } else {
        // If an order number is specified, shift existing sliders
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
          );

        if (existingSliders.length > 0) {
          // Sort in reverse to avoid unique constraint conflicts
          const sortedSliders = existingSliders.sort(
            (a, b) => b.orderNumber - a.orderNumber
          );

          for (const slider of sortedSliders) {
            await tx
              .update(heroSlidersTable)
              .set({
                orderNumber: slider.orderNumber + 1,
                updatedAt: new Date(),
                modifiedBy: currentUserId,
              })
              .where(eq(heroSlidersTable.id, slider.id));
          }
        }
      }

      // Create the new slider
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

    sendApiResponse(res, {
      status: status.CREATED,
      success: true,
      message: "Slider created successfully",
      data: result,
    });
  })
);

export default createSliderRoute;
