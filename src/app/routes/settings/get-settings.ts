import express from "express";
import httpStatus from "http-status";
import { db } from "../../db";
import { catchAsync, sendApiResponse } from "../../utils";
import AppError from "../../classes/AppError";

/**
 * GET /settings - Get global settings (Public access)
 * Returns site-wide configuration settings
 */
export const getSettingsRoute = express.Router();

getSettingsRoute.get(
  "/",
  catchAsync(async (req, res, next) => {
    // GET endpoints should only retrieve data, never create or modify it
    // Find existing settings only - do not create if it doesn't exist
    const settings = await db.globalSettings.findUnique({
      where: { id: 1 },
      include: {
        logoImage: {
          select: {
            id: true,
            url: true,
            publicId: true,
            altText: true,
            width: true,
            height: true,
            format: true,
          },
        },
        faviconImage: {
          select: {
            id: true,
            url: true,
            publicId: true,
            altText: true,
            width: true,
            height: true,
            format: true,
          },
        },
        metaImage: {
          select: {
            id: true,
            url: true,
            publicId: true,
            altText: true,
            width: true,
            height: true,
            format: true,
          },
        },
      },
    });

    // If settings don't exist, return appropriate response without creating them
    if (!settings) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        message:
          "Global settings not found. Please use POST /settings to initialize settings.",
        data: null,
      });
    }

    sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Global settings retrieved successfully",
      data: settings,
    });
  }),
);
