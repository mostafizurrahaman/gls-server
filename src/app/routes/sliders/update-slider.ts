// src/app/routes/sliders/update-slider.ts
import express from "express";
import { z } from "zod";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import { auth } from "../../middlewares/auth";
import { updateHeroSliderSchema, updateHeroSliderType } from "../../schemas";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";

const updateSliderRoute = express.Router();

updateSliderRoute.put(
  "/edit/:id",
  auth(["admin", "superadmin"]),
  validateZodSchema({ 
    params: z.object({ id: z.string() }),
    body: updateHeroSliderSchema 
  }),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body as updateHeroSliderType;
    const currentUserId = req.user?.id || null;

    // Validate ID is a number
    if (!id) {
      throw new AppError(status.BAD_REQUEST, "Slider ID is required");
    }
    const sliderId = parseInt(id);
    if (isNaN(sliderId)) {
      throw new AppError(status.BAD_REQUEST, "Invalid slider ID");
    }

    // Check if slider exists
    const existingSlider = await db.heroSlider.findUnique({
      where: { id: sliderId },
    });

    if (!existingSlider) {
      throw new AppError(status.NOT_FOUND, "Slider not found");
    }

    // Remove orderNumber from update data (handle via separate API)
    const { orderNumber, ...contentData } = updateData;

    // Update only the content fields
    const updatedSlider = await db.heroSlider.update({
      where: { id: sliderId },
      data: {
        ...contentData,
        modifiedBy: currentUserId,
      },
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Slider updated successfully",
      data: updatedSlider,
    });
  })
);

export default updateSliderRoute;
