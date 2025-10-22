// src/app/routes/sliders/delete-slider.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";

const deleteSliderRoute = express.Router();

deleteSliderRoute.delete(
  "/:id",
  auth(["admin", "superadmin"]),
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

    // Check if slider exists with image
    const existingSlider = await db.heroSlider.findUnique({
      where: { id: sliderId },
      include: { image: true },
    });

    if (!existingSlider) {
      throw new AppError(status.NOT_FOUND, "Slider not found");
    }

    // Handle deletion with atomic order normalization
    const result = await db.$transaction(async (tx) => {
      const deletedOrderNumber = existingSlider.orderNumber;

      // Delete image from DB if it exists
      if (existingSlider.image) {
        await tx.image.delete({ where: { id: existingSlider.image.id } });
      }

      // Delete the slider
      await tx.heroSlider.delete({
        where: { id: sliderId },
      });

      // Shift all sliders with higher order numbers down by 1
      await tx.heroSlider.updateMany({
        where: {
          orderNumber: { gt: deletedOrderNumber },
        },
        data: {
          orderNumber: { decrement: 1 },
          modifiedBy: currentUserId,
        },
      });

      // Get remaining sliders
      const remainingSliders = await tx.heroSlider.findMany({
        include: { image: true },
        orderBy: { orderNumber: "asc" },
      });

      return {
        deletedSliderId: sliderId,
        deletedOrderNumber,
        remainingSliders,
        totalRemaining: remainingSliders.length,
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
