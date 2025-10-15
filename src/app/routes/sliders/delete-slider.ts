// src/app/routes/sliders/delete-slider.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";

const deleteSliderRoute = express.Router();

deleteSliderRoute.delete(
  "/delete/:id",
  auth(["admin", "superadmin"]), // Require authentication with roles
  catchAsync(async (req, res) => {
    const { id } = req.params;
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

    // Handle deletion with order normalization
    const result = await db.$transaction(async (tx) => {
      // Get all sliders (both active and inactive) ordered by current order number
      const allSliders = await tx.heroSlider.findMany({
        select: {
          id: true,
          orderNumber: true,
          isActive: true,
        },
        orderBy: { orderNumber: "asc" },
      });

      // Delete the slider
      await tx.heroSlider.delete({
        where: { id: sliderId },
      });

      // Filter out the deleted slider
      const remainingSliders = allSliders.filter((s) => s.id !== sliderId);

      // Renumber all remaining sliders sequentially starting from 1
      for (let i = 0; i < remainingSliders.length; i++) {
        const newOrderNumber = i + 1;
        const slider = remainingSliders[i];

        if (slider && slider.orderNumber !== newOrderNumber) {
          await tx.heroSlider.update({
            where: { id: slider.id },
            data: {
              orderNumber: newOrderNumber,
              modifiedBy: currentUserId,
            },
          });
        }
      }

      return {
        deletedSliderId: sliderId,
        totalRemaining: remainingSliders.length,
        normalized: true,
      };
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Slider deleted and order normalized successfully",
      data: result,
    });
  })
);

export default deleteSliderRoute;
