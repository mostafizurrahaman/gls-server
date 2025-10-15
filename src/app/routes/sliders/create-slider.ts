// src/app/routes/sliders/create-slider.ts
import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
import { auth } from "../../middlewares/auth";
import { createHeroSliderSchema, createHeroSliderType } from "../../schemas";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";

const createSliderRoute = express.Router();

createSliderRoute.post(
  "/",
  // auth(["admin", "superadmin"]), // Require authentication
  validateZodSchema(createHeroSliderSchema),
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

    // 1. (Optional) Check if creating user exists
    if (currentUserId) {
      const user = await db.user.findUnique({
        where: { id: currentUserId },
      });

      if (!user) {
        throw new AppError(status.NOT_FOUND, "User not found");
      }
    }

    // 2. Handle slider creation with transaction
    const result = await db.$transaction(async (tx) => {
      let finalOrderNumber = orderNumber;

      // Determine the order number
      if (finalOrderNumber === undefined) {
        // If no order is specified, place it at the end
        const maxOrderResult = await tx.heroSlider.aggregate({
          where: { isActive: true },
          _max: { orderNumber: true },
        });

        finalOrderNumber = (maxOrderResult._max.orderNumber || 0) + 1;
      } else {
        // If an order number is specified, shift existing sliders
        const existingSliders = await tx.heroSlider.findMany({
          where: {
            orderNumber: { gte: finalOrderNumber },
            isActive: true,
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
      console.log({
        finalOrderNumber,
      });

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
      console.log(newSlider);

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
