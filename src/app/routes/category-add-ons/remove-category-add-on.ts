// controllers/categories/remove-category-addons.controller.ts
import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  removeCategoryAddOnBodySchema,
  removeCategoryAddOnParamsSchema,
  type RemoveCategoryAddOnBodyType,
  type RemoveCategoryAddOnParamsType,
} from "../../schemas/category-add-ons";

export const removeCategoryAddonsRoute = express.Router();

removeCategoryAddonsRoute.delete(
  "/:id/addons",
  auth(["admin", "superadmin"]),
  validateZodSchema({
    params: removeCategoryAddOnParamsSchema,
    body: removeCategoryAddOnBodySchema,
  }),
  catchAsync(async (req, res) => {
    const { id } = req.params as RemoveCategoryAddOnParamsType;
    const { addonIds, addonTexts, softDelete } = req.body as RemoveCategoryAddOnBodyType;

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

    const whereClause: Record<string, unknown> = {
      parentCategoryId: id,
    };

    if (addonIds && addonIds.length > 0) {
      whereClause.id = { in: addonIds };
    } else if (addonTexts && addonTexts.length > 0) {
      whereClause.addonText = { in: addonTexts };
    }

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

    const result = softDelete
      ? await db.categoryAddon.updateMany({
          where: whereClause,
          data: { isActive: false },
        })
      : await db.categoryAddon.deleteMany({
          where: whereClause,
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
      status: httpStatus.OK,
      success: true,
      message: `${result.count} add-on(s) ${
        softDelete ? "deactivated" : "removed"
      } successfully`,
      data: updatedCategory,
    });
  })
);
