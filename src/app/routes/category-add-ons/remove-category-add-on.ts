// controllers/categories/remove-category-addons.controller.ts
import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { removeCategoryAddOnBodySchema } from "../../schemas/category-add-ons";

export const removeCategoryAddonsRoute = express.Router();

removeCategoryAddonsRoute.delete(
  "/:id/addons",
  auth(["admin", "superadmin"]),
  validateZodSchema(removeCategoryAddOnBodySchema),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { addonIds, addonTexts, softDelete } = req.body;
    // addonIds: Array of addon IDs to remove
    // addonTexts: Array of addon texts to remove
    // softDelete: boolean - if true, mark as inactive instead of deleting

    // Validate request body
    if (
      (!addonIds || !Array.isArray(addonIds) || addonIds.length === 0) &&
      (!addonTexts || !Array.isArray(addonTexts) || addonTexts.length === 0)
    ) {
      return sendApiResponse(res, {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: "Either addonIds or addonTexts array is required",
        data: null,
      });
    }

    // Check if category exists
    const category = await db.category.findUnique({
      where: { id },
      include: {
        categoryAddons: true,
      },
    });

    if (!category) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        message: "Category not found",
        data: null,
      });
    }

    // Build where clause for add-ons to remove
    const whereClause: any = {
      parentCategoryId: id,
    };

    if (addonIds && addonIds.length > 0) {
      whereClause.id = { in: addonIds };
    } else if (addonTexts && addonTexts.length > 0) {
      whereClause.addonText = { in: addonTexts };
    }

    // Check if add-ons exist
    const addonsToRemove = await db.categoryAddon.findMany({
      where: whereClause,
    });

    if (addonsToRemove.length === 0) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        message: "No matching add-ons found",
        data: null,
      });
    }

    let result;

    if (softDelete) {
      // Soft delete - mark as inactive
      result = await db.categoryAddon.updateMany({
        where: whereClause,
        data: { isActive: false },
      });
    } else {
      // Hard delete
      result = await db.categoryAddon.deleteMany({
        where: whereClause,
      });
    }

    // Fetch updated category
    const updatedCategory = await db.category.findUnique({
      where: { id },
      include: {
        categoryAddons: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        services: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            profileUrl: true,
          },
        },
      },
    });

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: `${result.count} add-on(s) ${
        softDelete ? "deactivated" : "removed"
      } successfully`,
      data: updatedCategory,
    });
  })
);
