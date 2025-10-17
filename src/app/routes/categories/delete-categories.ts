// controllers/categories/delete-category.controller.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";

export const deleteCategoryRoute = express.Router();

deleteCategoryRoute.delete(
  "/:id",
  auth(["admin", "superadmin"]),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { softDelete } = req.query; // ?softDelete=true for soft delete

    // Check if category exists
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

    // Check if category has services
    if (existingCategory.services.length > 0 && softDelete !== "true") {
      return sendApiResponse(res, {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: `Cannot delete category with ${existingCategory.services.length} associated services. Use soft delete or remove services first.`,
        data: {
          servicesCount: existingCategory.services.length,
        },
      });
    }

    if (softDelete === "true") {
      // Soft delete - just mark as inactive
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

    // Hard delete - will cascade delete add-ons and services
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
