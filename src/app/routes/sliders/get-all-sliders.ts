// src/app/routes/sliders/get-all-sliders.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import status from "http-status";

const getAllSlidersRoute = express.Router();

getAllSlidersRoute.get(
  "/",
  auth, // Require authentication
  catchAsync(async (req, res) => {
    const { active_only = "true", sort = "asc", limit, offset = 0 } = req.query;

    const isActiveOnly = active_only === "true";
    const sortOrder = sort === "desc" ? "desc" : "asc";
    const limitNum = limit ? parseInt(limit as string) : undefined;
    const offsetNum = parseInt(offset as string);

    // Build query conditions
    const whereCondition = isActiveOnly ? { isActive: true } : {};

    // Get sliders with user information
    const sliders = await db.heroSlider.findMany({
      where: whereCondition,
      include: {
        createdByUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        modifiedByUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { orderNumber: sortOrder },
      skip: offsetNum,
      take: limitNum,
    });

    // Get total count for pagination
    const totalCount = await db.heroSlider.count({
      where: whereCondition,
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Sliders retrieved successfully",
      data: {
        sliders,
        pagination: {
          total: totalCount,
          limit: limitNum,
          offset: offsetNum,
          hasMore: limitNum ? sliders.length === limitNum : false,
        },
      },
    });
  })
);

export default getAllSlidersRoute;
