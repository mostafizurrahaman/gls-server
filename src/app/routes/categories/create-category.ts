import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  createCategorySchema,
  type CreateCategoryType,
} from "../../schemas/categories";

export const createCategoryRoute = express.Router();

createCategoryRoute.post(
  "/",
  auth(["admin", "superadmin"]),
  validateZodSchema({ body: createCategorySchema }),
  catchAsync(async (req, res) => {
    const {
      name,
      tagline,
      description,
      cardBannerUrl,
      detailsBannerUrl,
      isPremium,
      isRepairingService,
      isShowHome,
      sortOrder,
      userId,
      addons,
    } = req.body as CreateCategoryType;

    const existingCategory = await db.category.findUnique({
      where: { name },
    });

    if (existingCategory) {
      return sendApiResponse(res, {
        status: httpStatus.CONFLICT,
        success: false,
        message: "Category with this name already exists",
        data: null,
      });
    }

    if (userId) {
      const userExists = await db.user.findUnique({
        where: { id: userId },
      });

      if (!userExists) {
        return sendApiResponse(res, {
          status: httpStatus.NOT_FOUND,
          success: false,
          message: "User not found",
          data: null,
        });
      }
    }

    // Create category with add-ons
    const category = await db.category.create({
      data: {
        name,
        tagline,
        description,
        cardBannerUrl,
        detailsBannerUrl,
        isPremium: isPremium ?? false,
        isRepairingService: isRepairingService ?? false,
        isShowHome: isShowHome ?? false,
        sortOrder: sortOrder ?? 0,
        userId,
        categoryAddons: addons?.length
          ? {
              create: addons.map((addonText, index) => ({
                addonText,
                sortOrder: index + 1,
              })),
            }
          : undefined,
      },
      include: {
        categoryAddons: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        services: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            profileUrl: true,
          },
        },
      },
    });

    sendApiResponse(res, {
      status: httpStatus.CREATED,
      success: true,
      message: "Category created successfully",
      data: category,
    });
  })
);
