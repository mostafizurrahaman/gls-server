// src/app/routes/sliders/create-slider.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import { auth } from "../../middlewares/auth";
import { createHeroSliderSchema, createHeroSliderType } from "../../schemas";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";

const createSliderRoute = express.Router();

const MAX_SLIDERS = 15; // Maximum allowed sliders

createSliderRoute.post(
  "/",
  auth(["admin", "superadmin"]),
  validateZodSchema({ body: createHeroSliderSchema }),
  catchAsync(async (req, res) => {
    const {
      title,
      subtitle,
      imageUrl,
      orderNumber,
      buttonUrl,
      buttonText,
      isActive = true,
    } = req.body as createHeroSliderType;

    const currentUserId = req.user?.id || null;

    // Check slider count limit
    const sliderCount = await db.heroSlider.count();

    if (sliderCount >= MAX_SLIDERS) {
      throw new AppError(
        status.BAD_REQUEST,
        `Maximum of ${MAX_SLIDERS} sliders allowed. Please delete some existing sliders before adding new ones.`
      );
    }

    // Handle slider creation with transaction
    const result = await db.$transaction(async (tx) => {
      let finalOrderNumber = orderNumber;

      // Determine the order number
      if (finalOrderNumber === undefined) {
        // If no order is specified, place it at the end
        const maxOrderResult = await tx.heroSlider.aggregate({
          _max: { orderNumber: true },
        });

        finalOrderNumber = (maxOrderResult._max.orderNumber || 0) + 1;
      } else {
        // Validate order number is positive
        if (finalOrderNumber < 1) {
          throw new AppError(
            status.BAD_REQUEST,
            "Order number must be greater than 0"
          );
        }

        // If an order number is specified, shift existing sliders
        const existingSliders = await tx.heroSlider.findMany({
          where: {
            orderNumber: { gte: finalOrderNumber },
          },
          select: {
            id: true,
            orderNumber: true,
          },
          orderBy: { orderNumber: "desc" },
        });

        if (existingSliders.length > 0) {
          // Update existing sliders to shift their order numbers
          for (const slider of existingSliders) {
            await tx.heroSlider.update({
              where: { id: slider.id },
              data: {
                orderNumber: slider.orderNumber + 1,
                modifiedBy: currentUserId,
              },
            });
          }
        }
      }

      // Create the new slider
      const newSlider = await tx.heroSlider.create({
        data: {
          title,
          subtitle,
          imageUrl,
          orderNumber: finalOrderNumber,
          buttonUrl,
          buttonText,
          isActive,
          userId: currentUserId,
          modifiedBy: currentUserId,
        },
      });

      return newSlider;
    });

    sendApiResponse(res, {
      status: status.CREATED,
      success: true,
      message: "Slider created successfully",
      data: result,
    });
  })
);

export default createSliderRoute;
