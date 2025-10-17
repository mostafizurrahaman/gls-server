// src/app/schemas/categories/get-all-categories.ts
import z from "zod";

export const getAllCategoriesQuerySchema = z.object({
  page: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .optional(),
  limit: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  isPremium: z.enum(["true", "false"]).optional(),
  isRepairingService: z.enum(["true", "false"]).optional(),
  isShowHome: z.enum(["true", "false"]).optional(),
  search: z.string().optional(),
});

export type GetAllCategoriesQueryType = z.infer<
  typeof getAllCategoriesQuerySchema
>;
