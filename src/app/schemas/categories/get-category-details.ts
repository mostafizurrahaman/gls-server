// src/app/schemas/categories/get-category-details.ts
import z from "zod";

export const getCategoryDetailsParamsSchema = z.object({
  id: z.string().min(1, "Category ID is required"),
});

export const getCategoryDetailsQuerySchema = z.object({
  includeInactive: z.enum(["true", "false"]).optional(),
});

export type GetCategoryDetailsParamsType = z.infer<
  typeof getCategoryDetailsParamsSchema
>;
export type GetCategoryDetailsQueryType = z.infer<
  typeof getCategoryDetailsQuerySchema
>;
