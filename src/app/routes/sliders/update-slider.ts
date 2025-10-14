// src/app/routes/sliders/update-slider.ts
import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
import { auth } from "../../middlewares/auth";
import { updateHeroSliderSchema, updateHeroSliderType } from "../../schemas";
import { db } from "../../db";
import { heroSlidersTable } from "../../db/schemas";
import { eq, and, gte, sql } from "drizzle-orm";
import status from "http-status";
import AppError from "../../classes/AppError";

const updateSliderRoute = express.Router();

updateSliderRoute.put(
  "/:id",
  auth, // Require authentication
  validateZodSchema(updateHeroSliderSchema),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body as updateHeroSliderType;
    const currentUserId = req.user?.id || null;

    // Validate ID is a number
    if (!id) {
      throw new AppError(status.BAD_REQUEST, "Slider ID is required");
    }
    const sliderId = parseInt(id);
    if (isNaN(sliderId)) {
      throw new AppError(status.BAD_REQUEST, "Invalid slider ID");
    }

    // Check if slider exists
    const [existingSlider] = await db
      .select()
      .from(heroSlidersTable)
      .where(eq(heroSlidersTable.id, sliderId))
      .limit(1);

    if (!existingSlider) {
      throw new AppError(status.NOT_FOUND, "Slider not found");
    }

    // Handle order number changes with transaction
    const result = await db.transaction(async (tx) => {
      let finalOrderNumber = existingSlider.orderNumber;
      let needsShifting = false;

      // If order number is being changed
      if (
        updateData.orderNumber !== undefined &&
        updateData.orderNumber !== existingSlider.orderNumber
      ) {
        finalOrderNumber = updateData.orderNumber;
        needsShifting = true;

        // Check for conflicts with other active sliders
        const conflictingSliders = await tx
          .select({
            id: heroSlidersTable.id,
            orderNumber: heroSlidersTable.orderNumber,
          })
          .from(heroSlidersTable)
          .where(
            and(
              eq(heroSlidersTable.orderNumber, finalOrderNumber),
              eq(heroSlidersTable.isActive, true),
              sql`${heroSlidersTable.id} != ${sliderId}` // Exclude current slider
            )
          );

        if (conflictingSliders.length > 0) {
          // Determine shift direction based on current vs new position
          const isMovingUp = finalOrderNumber < existingSlider.orderNumber;

          if (isMovingUp) {
            // Moving up: shift sliders in the range [newPosition, oldPosition-1] down
            const slidersToShift = await tx
              .select({
                id: heroSlidersTable.id,
                orderNumber: heroSlidersTable.orderNumber,
              })
              .from(heroSlidersTable)
              .where(
                and(
                  gte(heroSlidersTable.orderNumber, finalOrderNumber),
                  sql`${heroSlidersTable.orderNumber} < ${existingSlider.orderNumber}`,
                  eq(heroSlidersTable.isActive, true),
                  sql`${heroSlidersTable.id} != ${sliderId}`
                )
              )
              .orderBy(sql`${heroSlidersTable.orderNumber} DESC`); // Process in reverse order

            // Shift sliders down
            for (const slider of slidersToShift) {
              await tx
                .update(heroSlidersTable)
                .set({
                  orderNumber: slider.orderNumber + 1,
                  updatedAt: new Date(),
                  modifiedBy: currentUserId,
                })
                .where(eq(heroSlidersTable.id, slider.id));
            }
          } else {
            // Moving down: shift sliders in the range [oldPosition+1, newPosition] up
            const slidersToShift = await tx
              .select({
                id: heroSlidersTable.id,
                orderNumber: heroSlidersTable.orderNumber,
              })
              .from(heroSlidersTable)
              .where(
                and(
                  sql`${heroSlidersTable.orderNumber} > ${existingSlider.orderNumber}`,
                  sql`${finalOrderNumber} >= ${heroSlidersTable.orderNumber}`,
                  eq(heroSlidersTable.isActive, true),
                  sql`${heroSlidersTable.id} != ${sliderId}`
                )
              )
              .orderBy(sql`${heroSlidersTable.orderNumber} ASC`); // Process in forward order

            // Shift sliders up
            for (const slider of slidersToShift) {
              await tx
                .update(heroSlidersTable)
                .set({
                  orderNumber: slider.orderNumber - 1,
                  updatedAt: new Date(),
                  modifiedBy: currentUserId,
                })
                .where(eq(heroSlidersTable.id, slider.id));
            }
          }
        }
      }

      // Update the slider
      const [updatedSlider] = await tx
        .update(heroSlidersTable)
        .set({
          ...updateData,
          orderNumber: finalOrderNumber,
          updatedAt: new Date(),
          modifiedBy: currentUserId,
        })
        .where(eq(heroSlidersTable.id, sliderId))
        .returning();

      return updatedSlider;
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Slider updated successfully",
      data: result,
    });
  })
);

export default updateSliderRoute;
