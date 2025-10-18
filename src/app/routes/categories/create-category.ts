// src/app/routes/categories/create-category.ts
import express from "express";
import httpStatus from "http-status";
import { Prisma } from "@prisma/client";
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
  catchAsync(async (req, res) => {
    const data = req.body as CreateCategoryType;

    // Use transaction for atomic operation
    const category = await db
      .$transaction(
        async (tx) => {
          // Check for duplicate (case-insensitive)
          const existingCategory = await tx.category.findFirst({
            where: {
              name: {
                equals: data.name,
                mode: "insensitive",
              },
            },
          });

          if (existingCategory) {
            throw new Error("DUPLICATE_CATEGORY");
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

          // Calculate sort order if not provided
          let sortOrder = data.sortOrder;
          if (sortOrder === undefined) {
            const maxSort = await tx.category.aggregate({
              _max: { sortOrder: true },
            });
            sortOrder = (maxSort._max.sortOrder ?? -1) + 1;
          } else {
            // Shift existing categories if needed
            await tx.category.updateMany({
              where: {
                sortOrder: {
                  gte: sortOrder,
                },
              },
              data: {
                sortOrder: {
                  increment: 1,
                },
              },
            });
          }

          // Create category with deduplicated add-ons
          const uniqueAddons = [...new Set(data.addons || [])];

          return await tx.category.create({
            data: {
              name: data.name,
              tagline: data.tagline,
              description: data.description,
              cardBannerUrl: data.cardBannerUrl,
              detailsBannerUrl: data.detailsBannerUrl,
              isPremium: data.isPremium,
              isRepairingService: data.isRepairingService,
              isShowHome: data.isShowHome,
              isActive: data.isActive,
              sortOrder,
              userId: data.userId,
              categoryAddons: uniqueAddons.length
                ? {
                    create: uniqueAddons.map((addonText, index) => ({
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
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 5000,
          timeout: 10000,
        }
      )
      .catch((error) => {
        if (error.message === "DUPLICATE_CATEGORY") {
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

    if (category && typeof category !== "object") return;

    sendApiResponse(res, {
      status: httpStatus.CREATED,
      success: true,
      message: "Category created successfully",
      data: category,
    });
  })
);
