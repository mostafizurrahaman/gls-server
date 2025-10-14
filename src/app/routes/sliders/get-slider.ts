// src/app/routes/sliders/get-slider.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import { heroSlidersTable, usersTable } from "../../db/schemas";
import { eq } from "drizzle-orm";
import status from "http-status";
import AppError from "../../classes/AppError";

const getSliderRoute = express.Router();

getSliderRoute.get(
  "/:id",
  auth, // Require authentication
  catchAsync(async (req, res) => {
    const { id } = req.params;

    // Validate ID is a number
    if (!id) {
      throw new AppError(status.BAD_REQUEST, "Slider ID is required");
    }
    const sliderId = parseInt(id);
    if (isNaN(sliderId)) {
      throw new AppError(status.BAD_REQUEST, "Invalid slider ID");
    }

    // Get slider with user information
    const [slider] = await db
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
      .where(eq(heroSlidersTable.id, sliderId))
      .limit(1);

    if (!slider) {
      throw new AppError(status.NOT_FOUND, "Slider not found");
    }

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Slider retrieved successfully",
      data: slider,
    });
  })
);

export default getSliderRoute;
