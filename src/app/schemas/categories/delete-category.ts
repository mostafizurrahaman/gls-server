// src/app/schemas/categories/delete-category.ts
import z from "zod";

export const deleteCategoryParamsSchema = z.object({
  id: z.string().min(1, "Category ID is required"),
});

export const deleteCategoryQuerySchema = z.object({
  softDelete: z.enum(["true", "false"]).optional(),
});

export type DeleteCategoryParamsType = z.infer<
  typeof deleteCategoryParamsSchema
>;
export type DeleteCategoryQueryType = z.infer<typeof deleteCategoryQuerySchema>;
