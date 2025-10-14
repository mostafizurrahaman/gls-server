// src/app/routes/sliders/get-all-sliders.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import { heroSlidersTable, usersTable } from "../../db/schemas";
import { eq, asc, desc, and, sql } from "drizzle-orm";
import status from "http-status";

const getAllSlidersRoute = express.Router();

getAllSlidersRoute.get(
  "/",
  auth, // Require authentication
  catchAsync(async (req, res) => {
    const { active_only = "true", sort = "asc", limit, offset = 0 } = req.query;

    const isActiveOnly = active_only === "true";
    const sortOrder = sort === "desc" ? desc : asc;
    const limitNum = limit ? parseInt(limit as string) : undefined;

    // Build query conditions
    const conditions = isActiveOnly
      ? [eq(heroSlidersTable.isActive, true)]
      : [];

    // Get sliders with user information
    const baseQuery = db
      .select({
        id: heroSlidersTable.id,
        title: heroSlidersTable.title,
        subtitle: heroSlidersTable.subtitle,
        imageUrl: heroSlidersTable.imageUrl,
        buttonText: heroSlidersTable.buttonText,
        buttonUrl: heroSlidersTable.buttonUrl,
        isActive: heroSlidersTable.isActive,
        orderNumber: heroSlidersTable.orderNumber,
        createdAt: heroSlidersTable.createdAt,
        updatedAt: heroSlidersTable.updatedAt,
        // User information
        createdBy: {
          id: usersTable.id,
          name: usersTable.name,
          email: usersTable.email,
        },
        modifiedBy: {
          id: usersTable.id,
          name: usersTable.name,
          email: usersTable.email,
        },
      })
      .from(heroSlidersTable)
      .leftJoin(usersTable, eq(heroSlidersTable.userId, usersTable.id))
      .leftJoin(usersTable, eq(heroSlidersTable.modifiedBy, usersTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(sortOrder(heroSlidersTable.orderNumber))
      .offset(parseInt(offset as string));

    // Apply limit if specified
    const sliders = limitNum
      ? await baseQuery.limit(limitNum)
      : await baseQuery;

    // Get total count for pagination
    const [totalCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(heroSlidersTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Sliders retrieved successfully",
      data: {
        sliders,
        pagination: {
          total: totalCount?.count || 0,
          limit: limitNum,
          offset: parseInt(offset as string),
          hasMore: limitNum ? sliders.length === limitNum : false,
        },
      },
    });
  })
);

export default getAllSlidersRoute;
