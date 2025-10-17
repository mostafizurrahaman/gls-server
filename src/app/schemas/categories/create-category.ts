// src/app/schemas/categories/create-category.ts
import z from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  tagline: z.string().max(255, "Tagline too long (max 255 chars)").optional(),
  description: z.string().max(1000, "Description too long (max 1000 chars)").optional(),
  cardBannerUrl: z.string().url("Invalid card banner URL"),
  detailsBannerUrl: z.string().url("Invalid details banner URL"),
  isPremium: z.boolean().optional(),
  isRepairingService: z.boolean().optional(),
  isShowHome: z.boolean().optional(),
  sortOrder: z.number().int().min(0, "Sort order must be 0 or greater").optional(),
  userId: z.string().uuid("Invalid user ID format").optional(),
  addons: z.array(z.string().min(1, "Addon text cannot be empty")).optional(),
});

export type CreateCategoryType = z.infer<typeof createCategorySchema>;
