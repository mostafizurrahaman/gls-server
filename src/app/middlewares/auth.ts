import { NextFunction, Request, RequestHandler, Response } from "express";
import { UserRole, usersTable } from "../db/schemas";

import status from "http-status";
import { verifyJwtToken } from "../utils";
import { env } from "../configs/env";
import AppError from "../classes/AppError";
import { JwtPayload } from "jsonwebtoken";
import { db } from "../db";
import { and, eq } from "drizzle-orm";

export const auth = (roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // get authorization Token :
    const authorization = req?.headers?.authorization;

    // Authorization header typically: "Bearer <token>"
    const bearerToken = authorization?.split(" ")?.[1];

    if (!bearerToken) {
      throw new AppError(status.UNAUTHORIZED, `You are unauthorized!`);
    }

    let decoded: JwtPayload;
    try {
      decoded = verifyJwtToken(
        bearerToken,
        env.ACCESS_TOKEN_SECRET
      ) as JwtPayload;
    } catch (err) {
      console.log(err);
      throw new AppError(status.UNAUTHORIZED, `You are unauthorized!`);
    }

    // destructure decoded data:
    const { email, role } = decoded as JwtPayload;

    // check is User Exists with this email:
    const [user] = await db
      .select()
      .from(usersTable)
      .where(
        and(
          eq(usersTable.email, email),
          eq(usersTable.role, role),
          eq(usersTable.userStatus, "active")
        )
      )
      .limit(1);

    // if user not exits :
    if (!user) {
      throw new AppError(status.NOT_FOUND, "User not found!");
    }

    // check is user roles have permission for route:
    if (
      Array.isArray(roles) &&
      roles?.length > 0 &&
      !roles.includes(user?.role)
    ) {
      throw new AppError(status.FORBIDDEN, "You are unauthroized!");
    }

    // set user to request:
    req.user = decoded;

    next();
  };
};
