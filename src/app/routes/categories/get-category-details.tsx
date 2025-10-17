// controllers/categories/get-single-category.controller.ts
import express from "express";
import { catchAsync, sendApiResponse } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { auth } from "../../middlewares/auth";

export const getSingleCategoryRoute = express.Router();

getSingleCategoryRoute.get(
  "/:id",
  auth(["admin", "superadmin"]),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { includeInactive } = req.query; // ?includeInactive=true to include inactive items

    const category = await db.category.findFirst({
      where: isUUID ? { id } : { name: id },
      include: {
        categoryAddons: {
          where: includeInactive === "true" ? {} : { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        services: {
          where: includeInactive === "true" ? {} : { isActive: true },
          orderBy: { sortOrder: "asc" },
          include: {
            serviceAddons: {
              where: includeInactive === "true" ? {} : { isActive: true },
              orderBy: { sortOrder: "asc" },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            profileUrl: true,
            role: true,
          },
        },
        _count: {
          select: {
            services:
              includeInactive === "true" ? true : { where: { isActive: true } },
            categoryAddons:
              includeInactive === "true" ? true : { where: { isActive: true } },
          },
        },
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

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Category retrieved successfully",
      data: category,
    });
  })
);
