import express from "express";
import { catchAsync, hashPassword, sendApiResponse } from "../../utils";
import httpStatus from "http-status";
import { db } from "../../db";
import { usersTable } from "../../db/schemas";
import { eq } from "drizzle-orm";
// define router
export const createUserRoute = express.Router();

createUserRoute.post(
  "/",
  catchAsync(async (req, res) => {
    const { name, email, password, profileUrl } = req.body;

    // check is user already exist with this email:
    const isUserExists = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));

    if (isUserExists?.[0]) {
      return sendApiResponse(res, {
        status: httpStatus.NOT_FOUND,
        success: true,
        message: "User already exist with this email!",
        data: null,
      });
    }

    // convert password to hash :
    const hashedPassword = await hashPassword(password);

    //  define user payload :
    const userPayload = {
      name,
      email,
      password: hashedPassword,
      profileUrl,
    };

    // create the user :
    const user = await db.insert(usersTable).values(userPayload).returning({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      profileUrl: usersTable.profileUrl,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
      updatedAt: usersTable.updatedAt,
    });

    sendApiResponse(res, {
      status: httpStatus.CREATED,
      success: true,
      message: "User created successfully",
      data: user?.[0] || null,
    });
  })
);
