// src/app/routes/categories/delete-categories.ts
import express from "express";
import httpStatus from "http-status";
import { Prisma } from "@prisma/client";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";
import { catchAsync, sendApiResponse } from "../../utils";
import { validateZodSchema } from "../../middlewares";
import {
  deleteCategoryParamsSchema,
  type DeleteCategoryParamsType,
} from "../../schemas/categories";

export const deleteCategoryRoute = express.Router();

deleteCategoryRoute.delete(
  "/:id",
  auth(["admin", "superadmin"]),
  validateZodSchema({
    params: deleteCategoryParamsSchema,
  }),
  catchAsync(async (req, res) => {
    const { id } = req.params as DeleteCategoryParamsType;

    const result = await db
      .$transaction(
        async (tx) => {
          const existingCategory = await tx.category.findUnique({
            where: { id },
            include: {
              services: true,
              categoryAddons: true,
            },
          });

          if (!existingCategory) {
            throw new Error("CATEGORY_NOT_FOUND");
          }

          // Check if category has associated services
          if (existingCategory.services.length > 0) {
            throw new Error(`HAS_SERVICES:${existingCategory.services.length}`);
          }

          const deletedOrder = existingCategory.sortOrder;

          // Delete the category (this will cascade delete categoryAddons)
          await tx.category.delete({
            where: { id },
          });

          // Normalize sort orders - shift remaining categories up
          await tx.category.updateMany({
            where: {
              sortOrder: { gt: deletedOrder },
            },
            data: {
              sortOrder: { decrement: 1 },
            },
          });

          return {
            id,
            name: existingCategory.name,
            deletedAddonsCount: existingCategory.categoryAddons.length,
          };
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 5000,
          timeout: 10000,
        }
      )
      .catch((error) => {
        if (error.message === "CATEGORY_NOT_FOUND") {
          return sendApiResponse(res, {
            status: httpStatus.NOT_FOUND,
            success: false,
            message: "Category not found",
            data: null,
          });
        }
        if (error.message.startsWith("HAS_SERVICES:")) {
          const servicesCount = parseInt(error.message.split(":")[1]);
          return sendApiResponse(res, {
            status: httpStatus.BAD_REQUEST,
            success: false,
            message: `Cannot delete category with ${servicesCount} associated service(s). Please remove all services first.`,
            data: {
              servicesCount,
            },
          });
        }
        throw error;
      });

    if (!result || typeof result !== "object") return;

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Category deleted successfully",
      data: result,
    });
  })
);
