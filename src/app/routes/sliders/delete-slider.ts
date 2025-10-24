// src/app/routes/sliders/delete-slider.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";
import { deleteFromCloudinaryByPublicId } from "../../utils/delete-image-by-public-id";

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

    // Handle atomic deletion with proper Cloudinary cleanup
    const result = await db.$transaction(async (tx) => {
      const deletedOrderNumber = existingSlider.orderNumber;
      let cloudinaryDeletionResult = null;

      // Step 1: Delete from Cloudinary first (external service)
      if (existingSlider.image) {
        try {
          cloudinaryDeletionResult = await deleteFromCloudinaryByPublicId(
            existingSlider.image.publicId,
            "image",
          );
          console.log(
            `Successfully deleted Cloudinary image: ${existingSlider.image.publicId}`,
          );
        } catch (cloudinaryError) {
          // If Cloudinary deletion fails, we need to fail the entire transaction
          // to maintain data consistency
          throw new AppError(
            status.INTERNAL_SERVER_ERROR,
            `Failed to delete image from Cloudinary: ${cloudinaryError instanceof Error ? cloudinaryError.message : "Unknown error"}`,
          );
        }
      }

      // Step 2: Delete image from DB only after successful Cloudinary deletion
      if (existingSlider.image) {
        await tx.image.delete({ where: { id: existingSlider.image.id } });
      }

      // Step 3: Delete the slider
      await tx.heroSlider.delete({
        where: { id: sliderId },
      });

      // Step 4: Shift all sliders with higher order numbers down by 1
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
        cloudinaryDeletion: cloudinaryDeletionResult,
      };
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message:
        "Slider deleted atomically with Cloudinary cleanup and order normalization",
      data: result,
    });
  }),
);

export default deleteSliderRoute;
