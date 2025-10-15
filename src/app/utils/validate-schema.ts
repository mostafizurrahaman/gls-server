import { RequestHandler } from "express";
import { ZodSchema } from "zod";

export const validateZodSchema = (schema: ZodSchema): RequestHandler => {
  return (req, res, next) => {
    console.log(req.body);
    try {
      const data = schema.safeParse(req.body);
      if (data?.success) {
        req.body = data.data;
        return next();
      }
      if (data.error) {
        return next(data.error);
      }
    } catch (error) {
      next(error);
    }
  };
};
