import express from "express";
import httpStatus, { status } from "http-status";
import { db } from "../../db";
import { usersTable } from "../../db/schemas";

import { catchAsync, sendApiResponse } from "../../utils";
import { and, eq } from "drizzle-orm";
import AppError from "../../classes/AppError";

// -----------------------------------------------------------------------------
// ROUTER SETUP
// -----------------------------------------------------------------------------
export const getMe = express.Router();

getMe.post(
  "/",
  catchAsync(async (req, res) => {
    const user = req.user;

    // get this user information :
    const [isUserExists] = await db
      .select()
      .from(usersTable)
      .where(
        and(
          eq(usersTable.email, user.email),
          eq(usersTable.role, user.role),
          eq(usersTable.userStatus, "active")
        )
      );

    if (!isUserExists) {
      throw new AppError(status.NOT_FOUND, "User not found!");
    }

    return sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Login successful!",
      data: {
        ...user,
        ...isUserExists,
        password: "",
      },
    });
  })
);
