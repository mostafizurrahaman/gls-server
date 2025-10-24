import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import AppError from "../../classes/AppError";
import { validateZodSchema } from "../../middlewares";
import {
  deleteTestimonialParamsSchema,
  type DeleteTestimonialParamsType,
} from "../../schemas/testimonials";
import { deleteFromCloudinaryByPublicId } from "../../utils/delete-image-by-public-id";

/**
 * DELETE /testimonials/:id - Delete a testimonial (Admin/Super Admin only)
 * Handles atomic deletion with Cloudinary cleanup
 */
export const deleteTestimonialRoute = express.Router();

deleteTestimonialRoute.delete(
  "/:id",
  auth(["admin", "superadmin"]),
  validateZodSchema({ params: deleteTestimonialParamsSchema }),
  catchAsync(async (req, res, next) => {
    const { id } = req.params as DeleteTestimonialParamsType;

    // Handle atomic deletion with proper Cloudinary cleanup
    const result = await db.$transaction(async (tx) => {
      // Step 1: Get testimonial with image relation
      const existingTestimonial = await tx.testimonial.findUnique({
        where: { id },
        include: { image: true },
      });

      if (!existingTestimonial) {
        throw new AppError(httpStatus.NOT_FOUND, "Testimonial not found");
      }

      let cloudinaryDeletionResult = null;

      // Step 2: Delete from Cloudinary if image exists
      if (existingTestimonial.image) {
        try {
          cloudinaryDeletionResult = await deleteFromCloudinaryByPublicId(
            existingTestimonial.image.publicId,
            "image",
          );
          console.log(
            `Successfully deleted testimonial image: ${existingTestimonial.image.publicId}`,
          );
        } catch (cloudinaryError) {
          // If Cloudinary deletion fails, fail the entire transaction
          throw new AppError(
            httpStatus.INTERNAL_SERVER_ERROR,
            `Failed to delete image from Cloudinary: ${cloudinaryError instanceof Error ? cloudinaryError.message : "Unknown error"}`,
          );
        }
      }

      // Step 3: Delete the testimonial (this will cascade delete image relation due to SetNull)
      await tx.testimonial.delete({
        where: { id },
      });

      return {
        id,
        name: existingTestimonial.name,
        deletedImageId: existingTestimonial.image?.id,
        cloudinaryDeletion: cloudinaryDeletionResult,
      };
    });

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Testimonial deleted atomically with Cloudinary cleanup",
      data: result,
    });
  }),
);

export default deleteTestimonialRoute;
