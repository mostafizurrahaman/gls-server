// controllers/categories/get-all-categories.controller.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";

export const getAllCategoriesRoute = express.Router();

getAllCategoriesRoute.get(
  "/",
  catchAsync(async (req, res) => {
    const {
      page = "1",
      limit = "10",
      sortBy = "sortOrder",
      sortOrder = "asc",
      isActive,
      isPremium,
      isRepairingService,
      isShowHome,
      search,
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};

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

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: "insensitive" } },
        { tagline: { contains: search as string, mode: "insensitive" } },
        { description: { contains: search as string, mode: "insensitive" } },
      ];
    }

    // Get total count
    const totalCount = await db.category.count({ where });

    // Get categories with pagination
    const categories = await db.category.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: {
        [sortBy as string]: sortOrder === "asc" ? "asc" : "desc",
      },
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

    const totalPages = Math.ceil(totalCount / limitNum);

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total_counts: totalCount,
        total_pages: totalPages,
      },
    });
  })
);
