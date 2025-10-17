// controllers/categories/get-bulk-categories.controller.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";

export const getBulkCategoriesRoute = express.Router();

getBulkCategoriesRoute.get(
  "/",
  auth(['admin', 'superadmin'])
  catchAsync(async (req, res) => {
    const {
      ids, // Comma-separated category IDs
      isActive,
      isPremium,
      isRepairingService,
      isShowHome,
    } = req.query;

    // Build where clause
    const where: any = {};

    if (ids) {
      const idArray = (ids as string).split(",").map((id) => id.trim());
      where.id = { in: idArray };
    }

    if (isActive !== undefined) {
      where.isActive = isActive === "true";
    }

    if (isPremium !== undefined) {
      where.isPremium = isPremium === "true";
    }

    if (isRepairingService !== undefined) {
      where.isRepairingService = isRepairingService === "true";
    }

    if (isShowHome !== undefined) {
      where.isShowHome = isShowHome === "true";
    }

    // Get all categories without pagination (for export)
    const categories = await db.category.findMany({
      where,
      orderBy: { sortOrder: "asc" },
      include: {
        categoryAddons: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        services: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          include: {
            serviceAddons: {
              where: { isActive: true },
              orderBy: { sortOrder: "asc" },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            profileUrl: true,
          },
        },
        _count: {
          select: {
            services: true,
            categoryAddons: true,
          },
        },
      },
    });

    if (categories.length === 0) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        message: "No categories found",
        data: [],
      });
    }

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: `${categories.length} categories retrieved for export`,
      data: categories,
      meta: {
        total: categories.length,
        exportedAt: new Date().toISOString(),
      },
    });
  })
);
