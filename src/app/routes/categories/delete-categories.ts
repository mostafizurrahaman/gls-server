// controllers/categories/delete-category.controller.ts
import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  deleteCategoryParamsSchema,
  deleteCategoryQuerySchema,
} from "../../schemas/categories";

export const deleteCategoryRoute = express.Router();

deleteCategoryRoute.delete(
  "/:id",
  auth(["admin", "superadmin"]),
  validateZodSchema({
    params: deleteCategoryParamsSchema,
    query: deleteCategoryQuerySchema,
  }),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { softDelete } = req.query;

    const existingCategory = await db.category.findUnique({
      where: { id },
      include: {
        services: true,
        categoryAddons: true,
      },
    });

    if (!existingCategory) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        message: "Category not found",
        data: null,
      });
    }

    if (existingCategory.services.length > 0 && !softDelete) {
      return sendApiResponse(res, {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: `Cannot delete category with ${existingCategory.services.length} associated services. Use soft delete or remove services first.`,
        data: {
          servicesCount: existingCategory.services.length,
        },
      });
    }

    if (softDelete) {
      const updatedCategory = await db.category.update({
        where: { id },
        data: { isActive: false },
        include: {
          categoryAddons: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
          services: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      });

      return sendApiResponse(res, {
        status: httpStatus.OK,
        success: true,
        message: "Category deactivated successfully",
        data: updatedCategory,
      });
    }

    await db.category.delete({
      where: { id },
    });

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Category deleted permanently",
      data: { id },
    });
  })
);
