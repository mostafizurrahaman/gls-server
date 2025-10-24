import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { updateAboutBlocksSchema } from "../../schemas/about";
import { validateZodSchema } from "../../middlewares/validate-schema";
import AppError from "../../classes/AppError";
import { handleImageSave } from "../../utils/image-helpers";

/**
 * PUT /about/blocks - Update vision and mission blocks (Admin/Super Admin only)
 */
export const updateAboutBlocksRoute = express.Router();

updateAboutBlocksRoute.put(
  "/",
  auth(["admin", "superadmin"]),
  validateZodSchema({ body: updateAboutBlocksSchema }),
  catchAsync(async (req, res, next) => {
    const { vision, mission } = req.body;

    const result = await db.$transaction(async (tx) => {
      // Get existing blocks
      const existingVision = await tx.aboutBlock.findUnique({
        where: { type: "VISION" },
        select: { imageId: true },
      });

      const existingMission = await tx.aboutBlock.findUnique({
        where: { type: "MISSION" },
        select: { imageId: true },
      });

      // Handle image saves
      const visionImageId = await handleImageSave(
        existingVision?.imageId,
        vision.image,
        tx
      );
      const missionImageId = await handleImageSave(
        existingMission?.imageId,
        mission.image,
        tx
      );

      const [updatedVision, updatedMission] = await Promise.all([
        tx.aboutBlock.upsert({
          where: { type: "VISION" },
          update: {
            title: vision.title,
            content: vision.content,
            imageId: visionImageId,
            isActive: vision.isActive ?? true,
          },
          create: {
            type: "VISION",
            title: vision.title,
            content: vision.content,
            imageId: visionImageId,
            isActive: true,
          },
          include: {
            image: {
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
        }),
        tx.aboutBlock.upsert({
          where: { type: "MISSION" },
          update: {
            title: mission.title,
            content: mission.content,
            imageId: missionImageId,
            isActive: mission.isActive ?? true,
          },
          create: {
            type: "MISSION",
            title: mission.title,
            content: mission.content,
            imageId: missionImageId,
            isActive: true,
          },
          include: {
            image: {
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
        }),
      ]);

      return { vision: updatedVision, mission: updatedMission };
    });

    return sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      data: result,
      message: "About blocks updated successfully",
    });
  }),
);
