import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { createCategorySchema } from "../../schemas/categories";

export const createCategoryRoute = express.Router();

createCategoryRoute.post(
  "/",
  auth(["admin", "superadmin"]),
  validateZodSchema(createCategorySchema),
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
      addons, // Array of addon texts: string[]
    } = req.body;

    // Validate required fields
    if (!name || !cardBannerUrl || !detailsBannerUrl) {
      return sendApiResponse(res, {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: "Name, card banner URL, and details banner URL are required",
        data: null,
      });
    }

    // Check if category already exists with same name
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

    // Validate userId if provided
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
              create: addons.map((addonText: string, index: number) => ({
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
