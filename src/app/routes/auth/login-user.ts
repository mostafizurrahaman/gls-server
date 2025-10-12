import express from "express";
import httpStatus from "http-status";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { usersTable } from "../../db/schemas";
import { env } from "../../configs/env";
import {
  catchAsync,
  compareHash,
  CreateToken,
  sendApiResponse,
} from "../../utils";

// -----------------------------------------------------------------------------
// ROUTER SETUP
// -----------------------------------------------------------------------------
export const loginUserRoute = express.Router();

loginUserRoute.post(
  "/",
  catchAsync(async (req, res) => {
    const { email, password } = req.body;

    // -------------------------------------------------------------------------
    // 1️⃣ Check if user exists
    // -------------------------------------------------------------------------
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));

    if (!user) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: false,
        data: null,
        message: "User not found!",
      });
    }

    // -------------------------------------------------------------------------
    // 2️⃣ Validate user status
    // -------------------------------------------------------------------------
    if (user.userStatus !== "active") {
      return sendApiResponse(res, {
        status: httpStatus.UNAUTHORIZED,
        success: false,
        data: null,
        message: "Your account is pending. Please contact support.",
      });
    }

    // -------------------------------------------------------------------------
    // 3️⃣ Validate password
    // -------------------------------------------------------------------------
    const isPasswordMatched = await compareHash(password, user.password);
    if (!isPasswordMatched) {
      return sendApiResponse(res, {
        status: httpStatus.UNAUTHORIZED,
        data: null,
        success: false,
        message: "Invalid credentials!",
      });
    }

    // -------------------------------------------------------------------------
    // 4️⃣ Generate tokens
    // -------------------------------------------------------------------------
    const payload = { email: user.email, role: user.role };

    const accessToken = CreateToken(
      payload,
      env.ACCESS_TOKEN_SECRET,
      env.ACCESS_TOKEN_EXPIRES_IN
    );

    const refreshToken = CreateToken(
      payload,
      env.REFRESH_TOKEN_SECRET,
      env.REFRESH_TOKEN_EXPIRES_IN
    );

    // -------------------------------------------------------------------------
    // 5️⃣ Send refresh token as cookie
    // -------------------------------------------------------------------------
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "none",
      secure: env.NODE_ENV === "production", // 🔥 secure in production
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // -------------------------------------------------------------------------
    // 6️⃣ Send response
    // -------------------------------------------------------------------------
    return sendApiResponse(res, {
      status: httpStatus.OK,
      success: true,
      message: "Login successful!",
      data: {
        accessToken,
        user: {
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.userStatus,
          profileUrl: user.profileUrl,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  })
);
