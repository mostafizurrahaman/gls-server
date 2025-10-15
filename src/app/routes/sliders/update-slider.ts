// src/app/routes/sliders/update-slider.ts
import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
import { auth } from "../../middlewares/auth";
import { updateHeroSliderSchema, updateHeroSliderType } from "../../schemas";
import { db } from "../../db";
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
    const existingSlider = await db.heroSlider.findUnique({
      where: { id: sliderId },
    });

    if (!existingSlider) {
      throw new AppError(status.NOT_FOUND, "Slider not found");
    }

    // Handle order number changes with transaction
    const result = await db.$transaction(async (tx) => {
      let finalOrderNumber = existingSlider.orderNumber;

      // If order number is being changed
      if (
        updateData.orderNumber !== undefined &&
        updateData.orderNumber !== existingSlider.orderNumber
      ) {
        finalOrderNumber = updateData.orderNumber;

        // Check for conflicts with other active sliders
        const conflictingSliders = await tx.heroSlider.findMany({
          where: {
            orderNumber: finalOrderNumber,
            isActive: true,
            id: { not: sliderId },
          },
          select: {
            id: true,
            orderNumber: true,
          },
        });

        if (conflictingSliders.length > 0) {
          // Determine shift direction based on current vs new position
          const isMovingUp = finalOrderNumber < existingSlider.orderNumber;

          if (isMovingUp) {
            // Moving up: shift sliders in the range [newPosition, oldPosition-1] down
            const slidersToShift = await tx.heroSlider.findMany({
              where: {
                orderNumber: {
                  gte: finalOrderNumber,
                  lt: existingSlider.orderNumber,
                },
                isActive: true,
                id: { not: sliderId },
              },
              select: {
                id: true,
                orderNumber: true,
              },
              orderBy: { orderNumber: "desc" },
            });

            // Shift sliders down
            for (const slider of slidersToShift) {
              await tx.heroSlider.update({
                where: { id: slider.id },
                data: {
                  orderNumber: slider.orderNumber + 1,
                  modifiedBy: currentUserId,
                },
              });
            }
          } else {
            // Moving down: shift sliders in the range [oldPosition+1, newPosition] up
            const slidersToShift = await tx.heroSlider.findMany({
              where: {
                orderNumber: {
                  gt: existingSlider.orderNumber,
                  lte: finalOrderNumber,
                },
                isActive: true,
                id: { not: sliderId },
              },
              select: {
                id: true,
                orderNumber: true,
              },
              orderBy: { orderNumber: "asc" },
            });

            // Shift sliders up
            for (const slider of slidersToShift) {
              await tx.heroSlider.update({
                where: { id: slider.id },
                data: {
                  orderNumber: slider.orderNumber - 1,
                  modifiedBy: currentUserId,
                },
              });
            }
          }
        }
      }

      // Update the slider
      const updatedSlider = await tx.heroSlider.update({
        where: { id: sliderId },
        data: {
          ...updateData,
          orderNumber: finalOrderNumber,
          modifiedBy: currentUserId,
        },
      });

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
