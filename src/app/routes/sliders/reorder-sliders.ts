// src/app/routes/sliders/swap-sliders.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import status from "http-status";
import AppError from "../../classes/AppError";

const swapSlidersRoute = express.Router();

swapSlidersRoute.put(
  "/swap",
  auth(["admin", "superadmin"]),
  catchAsync(async (req, res) => {
    const { sliderId1, sliderId2 } = req.body;
    const currentUserId = req.user?.id;

    if (!sliderId1 || !sliderId2 || sliderId1 === sliderId2) {
      throw new AppError(
        status.BAD_REQUEST,
        "Two different slider IDs required"
      );
    }

    const result = await db.$transaction(async (tx) => {
      // Get both sliders
      const [slider1, slider2] = await Promise.all([
        tx.heroSlider.findUnique({ where: { id: sliderId1 } }),
        tx.heroSlider.findUnique({ where: { id: sliderId2 } }),
      ]);

      if (!slider1 || !slider2) {
        throw new AppError(status.NOT_FOUND, "One or both sliders not found");
      }

      // Swap order numbers
      await Promise.all([
        tx.heroSlider.update({
          where: { id: sliderId1 },
          data: {
            orderNumber: slider2.orderNumber,
            modifiedBy: currentUserId,
          },
        }),
        tx.heroSlider.update({
          where: { id: sliderId2 },
          data: {
            orderNumber: slider1.orderNumber,
            modifiedBy: currentUserId,
          },
        }),
      ]);

      return { slider1: sliderId1, slider2: sliderId2, swapped: true };
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Sliders swapped successfully",
      data: result,
    });
  })
);

export default swapSlidersRoute;
