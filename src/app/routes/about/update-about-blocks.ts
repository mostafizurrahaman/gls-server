import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { updateAboutBlocksSchema } from "../../schemas/about";
import { validateZodSchema } from "../../middlewares/validate-schema";
import AppError from "../../classes/AppError";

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

    const [updatedVision, updatedMission] = await Promise.all([
      db.aboutBlock.upsert({
        where: { type: "VISION" },
        update: {
          title: vision.title,
          content: vision.content,
          imageId: vision.imageId,
          isActive: vision.isActive ?? true,
        },
        create: {
          type: "VISION",
          title: vision.title,
          content: vision.content,
          imageId: vision.imageId,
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
      db.aboutBlock.upsert({
        where: { type: "MISSION" },
        update: {
          title: mission.title,
          content: mission.content,
          imageId: mission.imageId,
          isActive: mission.isActive ?? true,
        },
        create: {
          type: "MISSION",
          title: mission.title,
          content: mission.content,
          imageId: mission.imageId,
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

    return sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      data: {
        visionBlock: updatedVision,
        missionBlock: updatedMission,
      },
      message: "About blocks updated successfully",
    });
  }),
);
