import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import AppError from "../../classes/AppError";
import { validateZodSchema } from "../../middlewares";
import { updateAboutPageSchema } from "../../schemas/about";
import { deleteFromCloudinaryByPublicId } from "../../utils/delete-image-by-public-id";

/**
 * PUT /about - Update about page (Admin/Super Admin only)
 * Handles atomic updates with optional banner image replacement
 */
export const updateAboutPageRoute = express.Router();

updateAboutPageRoute.put(
  "/",
  auth(["admin", "superadmin"]),
  validateZodSchema({ body: updateAboutPageSchema }),
  catchAsync(async (req, res, next) => {
    const updateData = req.body;

    // Handle atomic about page update with optional image replacement
    const result = await db.$transaction(async (tx) => {
      // Get existing about page
      const existingAboutPage = await tx.aboutPage.findUnique({
        where: { id: 1 },
        include: { bannerImage: true },
      });

      if (!existingAboutPage) {
        // Create about page if it doesn't exist
        let newImageRecord = null;
        if (updateData.bannerImage) {
          newImageRecord = await tx.image.create({
            data: {
              url: updateData.bannerImage.url,
              publicId: updateData.bannerImage.publicId,
              folder: updateData.bannerImage.folder || "app/about",
              altText: updateData.bannerImage.altText || "About page banner",
              width: updateData.bannerImage.width,
              height: updateData.bannerImage.height,
              format: updateData.bannerImage.format,
              size: updateData.bannerImage.size,
            },
          });
        }

        return await tx.aboutPage.create({
          data: {
            id: 1,
            introTitle: updateData.introTitle,
            introSubtitle: updateData.introSubtitle,
            heroText: updateData.heroText,
            bannerImageId: newImageRecord?.id,
            isActive: updateData.isActive ?? true,
          },
          include: {
            bannerImage: {
              select: {
                id: true,
                url: true,
                publicId: true,
                altText: true,
                width: true,
                height: true,
                format: true,
              },
            },
          },
        });
      }

      // Handle image replacement if new image is provided
      let newImageRecord = null;
      let cloudinaryDeletionResult = null;

      if (updateData.bannerImage) {
        // Delete old image from Cloudinary if it exists
        if (existingAboutPage.bannerImage) {
          try {
            cloudinaryDeletionResult = await deleteFromCloudinaryByPublicId(
              existingAboutPage.bannerImage.publicId,
              "image",
            );
            console.log(
              `Successfully deleted old about page banner: ${existingAboutPage.bannerImage.publicId}`,
            );
          } catch (cloudinaryError) {
            throw new AppError(
              httpStatus.INTERNAL_SERVER_ERROR,
              `Failed to delete old banner image from Cloudinary: ${cloudinaryError instanceof Error ? cloudinaryError.message : "Unknown error"}`,
            );
          }

          // Delete old image record from database
          await tx.image.delete({
            where: { id: existingAboutPage.bannerImage.id },
          });
        }

        // Create new image record
        newImageRecord = await tx.image.create({
          data: {
            url: updateData.bannerImage.url,
            publicId: updateData.bannerImage.publicId,
            folder: updateData.bannerImage.folder || "app/about",
            altText: updateData.bannerImage.altText || "About page banner",
            width: updateData.bannerImage.width,
            height: updateData.bannerImage.height,
            format: updateData.bannerImage.format,
            size: updateData.bannerImage.size,
          },
        });
      }

      // Update the about page
      return await tx.aboutPage.update({
        where: { id: 1 },
        data: {
          introTitle: updateData.introTitle,
          introSubtitle: updateData.introSubtitle,
          heroText: updateData.heroText,
          bannerImageId: newImageRecord?.id,
          isActive: updateData.isActive,
        },
        include: {
          bannerImage: {
            select: {
              id: true,
              url: true,
              publicId: true,
              altText: true,
              width: true,
              height: true,
              format: true,
            },
          },
        },
      });
    });

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "About page updated atomically with banner image management",
      data: result,
    });
  }),
);
