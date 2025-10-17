// controllers/categories/update-category.controller.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";

export const updateCategoryRoute = express.Router();

updateCategoryRoute.put(
  "/:id",
  auth(["admin", "superadmin"]),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const {
      name,
      tagline,
      description,
      cardBannerUrl,
      detailsBannerUrl,
      isPremium,
      isRepairingService,
      isShowHome,
      isActive,
      sortOrder,
      userId,
      addons, // Optional: if provided, will replace all existing add-ons
    } = req.body;

    // Check if category exists
    const existingCategory = await db.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        message: "Category not found",
        data: null,
      });
    }

    // Check if name is being changed and if it conflicts with another category
    if (name && name !== existingCategory.name) {
      const nameConflict = await db.category.findUnique({
        where: { name },
      });

      if (nameConflict) {
        return sendApiResponse(res, {
          status: httpStatus.CONFLICT,
          success: false,
          message: "Category with this name already exists",
          data: null,
        });
      }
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

    // If addons are provided, replace all existing add-ons
    if (addons !== undefined) {
      // Delete existing add-ons
      await db.categoryAddon.deleteMany({
        where: { parentCategoryId: id },
      });

      // Create new add-ons if provided
      if (addons.length > 0) {
        await db.categoryAddon.createMany({
          data: addons.map((addonText: string, index: number) => ({
            parentCategoryId: id,
            addonText,
            sortOrder: index + 1,
          })),
        });
      }
    }

    // Update category
    const updatedCategory = await db.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(tagline !== undefined && { tagline }),
        ...(description !== undefined && { description }),
        ...(cardBannerUrl && { cardBannerUrl }),
        ...(detailsBannerUrl && { detailsBannerUrl }),
        ...(isPremium !== undefined && { isPremium }),
        ...(isRepairingService !== undefined && { isRepairingService }),
        ...(isShowHome !== undefined && { isShowHome }),
        ...(isActive !== undefined && { isActive }),
        ...(sortOrder !== undefined && { sortOrder }),
        ...(userId !== undefined && { userId }),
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
      status: httpStatus.OK,
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  })
);
