// src/app/routes/categories/update-categories.ts
import express from "express";
import httpStatus from "http-status";
import { Prisma } from "@prisma/client";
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
    const data = req.body as UpdateCategoryType;

    const updatedCategory = await db
      .$transaction(
        async (tx) => {
          const existingCategory = await tx.category.findUnique({
            where: { id },
          });

          if (!existingCategory) {
            throw new Error("CATEGORY_NOT_FOUND");
          }

          // Check for name conflict (case-insensitive)
          if (data.name && data.name !== existingCategory.name) {
            const nameConflict = await tx.category.findFirst({
              where: {
                name: {
                  equals: data.name,
                  mode: "insensitive",
                },
                id: { not: id },
              },
            });

            if (nameConflict) {
              throw new Error("DUPLICATE_NAME");
            }
          }

          // Validate userId if provided
          if (data.userId) {
            const userExists = await tx.user.findUnique({
              where: { id: data.userId },
            });

            if (!userExists) {
              throw new Error("USER_NOT_FOUND");
            }
          }

          // Handle sort order change
          if (
            data.sortOrder !== undefined &&
            data.sortOrder !== existingCategory.sortOrder
          ) {
            const oldOrder = existingCategory.sortOrder;
            const newOrder = data.sortOrder;

            if (newOrder > oldOrder) {
              // Moving down: shift items up
              await tx.category.updateMany({
                where: {
                  id: { not: id },
                  sortOrder: {
                    gt: oldOrder,
                    lte: newOrder,
                  },
                },
                data: {
                  sortOrder: { decrement: 1 },
                },
              });
            } else {
              // Moving up: shift items down
              await tx.category.updateMany({
                where: {
                  id: { not: id },
                  sortOrder: {
                    gte: newOrder,
                    lt: oldOrder,
                  },
                },
                data: {
                  sortOrder: { increment: 1 },
                },
              });
            }
          }

          // Handle add-ons update
          if (Array.isArray(data.addons)) {
            // Remove existing add-ons
            await tx.categoryAddon.deleteMany({
              where: { parentCategoryId: id },
            });

            // Add new unique add-ons
            const uniqueAddons = [...new Set(data.addons)];
            if (uniqueAddons.length > 0) {
              await tx.categoryAddon.createMany({
                data: uniqueAddons.map((addonText, index) => ({
                  parentCategoryId: id,
                  addonText,
                  sortOrder: index + 1,
                })),
              });
            }
          }

          // Update category
          return await tx.category.update({
            where: { id },
            data: {
              ...(data.name && { name: data.name }),
              ...(data.tagline !== undefined && { tagline: data.tagline }),
              ...(data.description !== undefined && {
                description: data.description,
              }),
              ...(data.cardBannerUrl && { cardBannerUrl: data.cardBannerUrl }),
              ...(data.detailsBannerUrl && {
                detailsBannerUrl: data.detailsBannerUrl,
              }),
              ...(data.isPremium !== undefined && {
                isPremium: data.isPremium,
              }),
              ...(data.isRepairingService !== undefined && {
                isRepairingService: data.isRepairingService,
              }),
              ...(data.isShowHome !== undefined && {
                isShowHome: data.isShowHome,
              }),
              ...(data.isActive !== undefined && { isActive: data.isActive }),
              ...(data.sortOrder !== undefined && {
                sortOrder: data.sortOrder,
              }),
              ...(data.userId !== undefined && { userId: data.userId }),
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
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 5000,
          timeout: 10000,
        }
      )
      .catch((error) => {
        if (error.message === "CATEGORY_NOT_FOUND") {
          return sendApiResponse(res, {
            status: httpStatus.NOT_FOUND,
            success: false,
            message: "Category not found",
            data: null,
          });
        }
        if (error.message === "DUPLICATE_NAME") {
          return sendApiResponse(res, {
            status: httpStatus.CONFLICT,
            success: false,
            message: "Category with this name already exists",
            data: null,
          });
        }
        if (error.message === "USER_NOT_FOUND") {
          return sendApiResponse(res, {
            status: httpStatus.NOT_FOUND,
            success: false,
            message: "User not found",
            data: null,
          });
        }
        throw error;
      });

    if (updatedCategory && typeof updatedCategory !== "object") return;

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  })
);
