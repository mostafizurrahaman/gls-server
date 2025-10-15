import { NextFunction, Request, Response } from "express";
import status from "http-status";
import { verifyJwtToken } from "../utils";
import { env } from "../configs/env";
import AppError from "../classes/AppError";
import { JwtPayload } from "jsonwebtoken";
import { db } from "../db";
// roles are strings matching Prisma Role enum values (e.g. 'user', 'admin', 'superadmin')

export const auth = (roles: string[] = []) => {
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

    // check is User Exists with this email using Prisma client:
    const user = await db.user.findFirst({
      where: {
        email: String(email),
        role: String(role) as any,
        userStatus: "active",
      },
    });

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

    // set user to request (typed as JwtPayload)
    req.user = decoded as JwtPayload;

    next();
  };
};
