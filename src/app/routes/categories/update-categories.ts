// controllers/categories/update-category.controller.ts
import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  updateCategoryParamsSchema,
  updateCategorySchema,
  type UpdateCategoryParamsType,
  type UpdateCategoryType,
} from "../../schemas/categories";

export const updateCategoryRoute = express.Router();

updateCategoryRoute.put(
  "/:id",
  auth(["admin", "superadmin"]),
  validateZodSchema({
    params: updateCategoryParamsSchema,
    body: updateCategorySchema,
  }),
  catchAsync(async (req, res) => {
    const { id } = req.params as UpdateCategoryParamsType;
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
      addons,
    } = req.body as UpdateCategoryType;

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

    if (Array.isArray(addons)) {
      await db.$transaction([
        db.categoryAddon.deleteMany({ where: { parentCategoryId: id } }),
        ...(addons.length
          ? [
              db.categoryAddon.createMany({
                data: addons.map((addonText, index) => ({
                  parentCategoryId: id,
                  addonText,
                  sortOrder: index + 1,
                })),
              }),
            ]
          : []),
      ]);
    }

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
