// src/app/routes/sliders/reorder-sliders.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import { auth } from "../../middlewares/auth";
import { db } from "../../db";
import { heroSlidersTable } from "../../db/schemas";
import { eq, and, inArray } from "drizzle-orm";
import status from "http-status";
import AppError from "../../classes/AppError";

const reorderSlidersRoute = express.Router();

// Schema for bulk reorder request
interface ReorderRequest {
  sliderOrders: Array<{
    id: number;
    orderNumber: number;
  }>;
}

reorderSlidersRoute.put(
  "/reorder",
  auth, // Require authentication
  catchAsync(async (req, res) => {
    const { sliderOrders } = req.body as ReorderRequest;
    const currentUserId = req.user?.id;

    // Validate input
    if (!Array.isArray(sliderOrders) || sliderOrders.length === 0) {
      throw new AppError(status.BAD_REQUEST, "Invalid reorder data");
    }

    // Validate each slider order entry
    for (const item of sliderOrders) {
      if (
        !item.id ||
        !item.orderNumber ||
        typeof item.id !== "number" ||
        typeof item.orderNumber !== "number"
      ) {
        throw new AppError(status.BAD_REQUEST, "Invalid slider order data");
      }
    }

    // Check for duplicate order numbers
    const orderNumbers = sliderOrders.map((item) => item.orderNumber);
    const uniqueOrderNumbers = new Set(orderNumbers);
    if (orderNumbers.length !== uniqueOrderNumbers.size) {
      throw new AppError(status.BAD_REQUEST, "Duplicate order numbers found");
    }

    // Check for duplicate slider IDs
    const sliderIds = sliderOrders.map((item) => item.id);
    const uniqueSliderIds = new Set(sliderIds);
    if (sliderIds.length !== uniqueSliderIds.size) {
      throw new AppError(status.BAD_REQUEST, "Duplicate slider IDs found");
    }

    // Validate all sliders exist and are active
    const existingSliders = await db
      .select({
        id: heroSlidersTable.id,
        orderNumber: heroSlidersTable.orderNumber,
        isActive: heroSlidersTable.isActive,
      })
      .from(heroSlidersTable)
      .where(inArray(heroSlidersTable.id, sliderIds));

    if (existingSliders.length !== sliderIds.length) {
      throw new AppError(status.BAD_REQUEST, "One or more sliders not found");
    }

    // Check if all sliders are active
    const inactiveSliders = existingSliders.filter(
      (slider) => !slider.isActive
    );
    if (inactiveSliders.length > 0) {
      throw new AppError(status.BAD_REQUEST, "Cannot reorder inactive sliders");
    }

    // Perform bulk reorder with transaction
    const result = await db.transaction(async (tx) => {
      const updatePromises = sliderOrders.map(({ id, orderNumber }) =>
        tx
          .update(heroSlidersTable)
          .set({
            orderNumber,
            updatedAt: new Date(),
            modifiedBy: currentUserId,
          })
          .where(eq(heroSlidersTable.id, id))
      );

      await Promise.all(updatePromises);

      // Return updated sliders
      const updatedSliders = await tx
        .select({
          id: heroSlidersTable.id,
          title: heroSlidersTable.title,
          orderNumber: heroSlidersTable.orderNumber,
          isActive: heroSlidersTable.isActive,
        })
        .from(heroSlidersTable)
        .where(inArray(heroSlidersTable.id, sliderIds))
        .orderBy(heroSlidersTable.orderNumber);

      return updatedSliders;
    });

    sendApiResponse(res, {
      status: status.OK,
      success: true,
      message: "Sliders reordered successfully",
      data: {
        reorderedSliders: result,
        totalUpdated: result.length,
      },
    });
  })
);

export default reorderSlidersRoute;
