// controllers/categories/add-category-addons.controller.ts
import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  createCategoryAddOnBodySchema,
  createCategoryAddOnParamsSchema,
  type CreateCategoryAddOnBodyType,
  type CreateCategoryAddOnParamsType,
} from "../../schemas/category-add-ons";

export const addCategoryAddonsRoute = express.Router();

addCategoryAddonsRoute.post(
  "/:id/addons",
  auth(["admin", "superadmin"]),
  validateZodSchema({
    params: createCategoryAddOnParamsSchema,
    body: createCategoryAddOnBodySchema,
  }),
  catchAsync(async (req, res) => {
    const { id } = req.params as CreateCategoryAddOnParamsType;
    const { addons } = req.body as CreateCategoryAddOnBodyType;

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

    const maxSortOrder =
      category.categoryAddons.length > 0
        ? Math.max(...category.categoryAddons.map((a) => a.sortOrder))
        : 0;

    const createdAddons = await db.categoryAddon.createMany({
      data: addons.map((addonText: string, index: number) => ({
        parentCategoryId: id,
        addonText,
        sortOrder: maxSortOrder + index + 1,
      })),
    });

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
