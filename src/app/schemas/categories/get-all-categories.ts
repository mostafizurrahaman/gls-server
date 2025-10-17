// src/app/schemas/categories/get-all-categories.ts
import z from "zod";

export const getAllCategoriesQuerySchema = z.object({
  page: z.coerce.number().int().positive("Page must be positive").default(1),
  limit: z.coerce.number().int().positive("Limit must be positive").max(100, "Limit max 100").default(10),
  sortBy: z.string().trim().min(1, "Sort field is required").default("sortOrder"),
  sortOrder: z.enum(["asc", "desc"], { message: "Sort order must be asc or desc" }).default("asc"),
  isActive: z.coerce.boolean().optional(),
  isPremium: z.coerce.boolean().optional(),
  isRepairingService: z.coerce.boolean().optional(),
  isShowHome: z.coerce.boolean().optional(),
  search: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, "Search text is required")
    .optional(),
});

export type GetAllCategoriesQueryType = z.infer<
  typeof getAllCategoriesQuerySchema
>;
