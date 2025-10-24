import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { updateCompanyStorySchema } from "../../schemas/about";
import { validateZodSchema } from "../../middlewares/validate-schema";
import AppError from "../../classes/AppError";

/**
 * PUT /about/story - Update company story (Admin/Super Admin only)
 */
export const updateCompanyStoryRoute = express.Router();

updateCompanyStoryRoute.put(
  "/",
  auth(["admin", "superadmin"]),
  validateZodSchema({ body: updateCompanyStorySchema }),
  catchAsync(async (req, res, next) => {
    const { title, content, leftImageId, isActive } = req.body;

    const companyStory = await db.companyStory.upsert({
      where: { aboutPageId: 1 },
      update: {
        title,
        content,
        leftImageId,
        isActive,
      },
      create: {
        aboutPageId: 1,
        title,
        content,
        leftImageId,
        isActive: true,
      },
      include: {
        leftImage: {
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

    return sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      data: { companyStory },
      message: "Company story updated successfully",
    });
  }),
);
