// controllers/categories/get-all-categories.controller.ts
import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  getAllCategoriesQuerySchema,
  type GetAllCategoriesQueryType,
} from "../../schemas/categories";

export const getAllCategoriesRoute = express.Router();

getAllCategoriesRoute.get(
  "/",
  validateZodSchema({ query: getAllCategoriesQuerySchema }),
  catchAsync(async (req, res) => {
    const query = req.query as unknown as GetAllCategoriesQueryType;
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      isActive,
      isPremium,
      isRepairingService,
      isShowHome,
      search,
    } = query;

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (typeof isActive === "boolean") {
      where.isActive = isActive;
    }

    if (typeof isPremium === "boolean") {
      where.isPremium = isPremium;
    }

    if (typeof isRepairingService === "boolean") {
      where.isRepairingService = isRepairingService;
    }

    if (typeof isShowHome === "boolean") {
      where.isShowHome = isShowHome;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { tagline: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const totalCount = await db.category.count({ where });

    const categories = await db.category.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: sortOrder,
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

    const totalPages = Math.ceil(totalCount / limit);

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
      pagination: {
        page,
        limit,
        total_counts: totalCount,
        total_pages: totalPages,
      },
    });
  })
);
