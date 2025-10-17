// controllers/categories/add-category-addons.controller.ts
import express from "express";
import { catchAsync, sendApiResponse, validateZodSchema } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { createCategoryAddOnBodySchema } from "../../schemas/category-add-ons";

export const addCategoryAddonsRoute = express.Router();

addCategoryAddonsRoute.post(
  "/:id/addons",
  auth(["admin", "superadmin"]),
  validateZodSchema(createCategoryAddOnBodySchema),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { addons } = req.body; // Array of addon texts: string[]

    // Validate request body
    if (!addons || !Array.isArray(addons) || addons.length === 0) {
      return sendApiResponse(res, {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: "Addons array is required and must not be empty",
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

    // Check for duplicate add-ons
    const existingAddonTexts = category.categoryAddons.map((a) => a.addonText);
    const duplicates = addons.filter((addon) =>
      existingAddonTexts.includes(addon)
    );

    if (duplicates.length > 0) {
      return sendApiResponse(res, {
        status: httpStatus.CONFLICT,
        success: false,
        message: "Some add-ons already exist",
        data: {
          duplicates,
        },
      });
    }

    // Get the highest sort order
    const maxSortOrder =
      category.categoryAddons.length > 0
        ? Math.max(...category.categoryAddons.map((a) => a.sortOrder))
        : 0;

    // Create new add-ons
    const createdAddons = await db.categoryAddon.createMany({
      data: addons.map((addonText: string, index: number) => ({
        parentCategoryId: id,
        addonText,
        sortOrder: maxSortOrder + index + 1,
      })),
    });

    // Fetch updated category with all add-ons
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
      status: httpStatus.CREATED,
      success: true,
      message: `${createdAddons.count} add-on(s) added successfully`,
      data: updatedCategory,
    });
  })
);
