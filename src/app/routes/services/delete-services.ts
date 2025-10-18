import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import { Prisma } from "@prisma/client";
import { db } from "../../db";
import { catchAsync, sendApiResponse } from "../../utils";
import AppError from "../../classes/AppError";

/**
 * Controller for deleting a service by ID
 * Performs cascade deletion of service add-ons, returns 204 on success
 */
export const deleteServices = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  await db.$transaction(
    async (tx) => {
      // Check if service exists
      const existingService = await tx.service.findUnique({
        where: { id },
        select: { id: true }
      });

      if (!existingService) {
        throw new AppError(httpStatus.NOT_FOUND, "Service not found");
      }

      // Delete the service (cascade will handle serviceAddons due to onDelete: Cascade)
      await tx.service.delete({
        where: { id }
      });

      return { deleted: true };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 5000,
      timeout: 10000
    }
  );

  return res.status(httpStatus.NO_CONTENT).send();
});

export default deleteServices;
