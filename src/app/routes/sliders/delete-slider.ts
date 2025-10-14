// src/app/routes/sliders/delete-slider.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import { heroSlidersTable } from "../../db/schemas";
import { eq, and, gte, sql } from "drizzle-orm";
import status from "http-status";
import AppError from "../../classes/AppError";

const deleteSliderRoute = express.Router();

deleteSliderRoute.delete(
  "/:id",
  auth, // Require authentication
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { normalize_order = "true" } = req.query;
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

    const shouldNormalize = normalize_order === "true";

    // Handle deletion with optional order normalization
    const result = await db.transaction(async (tx) => {
      if (shouldNormalize) {
        // Get all active sliders ordered by current order number
        const allActiveSliders = await tx
          .select({
            id: heroSlidersTable.id,
            orderNumber: heroSlidersTable.orderNumber,
          })
          .from(heroSlidersTable)
          .where(eq(heroSlidersTable.isActive, true))
          .orderBy(heroSlidersTable.orderNumber);

        // Delete the slider first
        await tx
          .delete(heroSlidersTable)
          .where(eq(heroSlidersTable.id, sliderId));

        // Renumber remaining sliders sequentially
        const remainingSliders = allActiveSliders.filter(
          (s) => s.id !== sliderId
        );

        for (let i = 0; i < remainingSliders.length; i++) {
          const newOrderNumber = i + 1;
          const slider = remainingSliders[i];
          if (slider && slider.orderNumber !== newOrderNumber) {
            await tx
              .update(heroSlidersTable)
              .set({
                orderNumber: newOrderNumber,
                updatedAt: new Date(),
                modifiedBy: currentUserId,
              })
              .where(eq(heroSlidersTable.id, slider.id));
          }
        }

        return {
          deleted: true,
          normalized: true,
          message: "Slider deleted and order normalized",
        };
      } else {
        // Simple deletion without normalization
        await tx
          .delete(heroSlidersTable)
          .where(eq(heroSlidersTable.id, sliderId));

        return {
          deleted: true,
          normalized: false,
          message: "Slider deleted (order not normalized)",
        };
      }
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: result.message,
      data: result,
    });
  })
);

export default deleteSliderRoute;
