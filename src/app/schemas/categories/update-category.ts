// src/app/schemas/categories/update-category.ts
import z from "zod";

export const updateCategorySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  cardBannerUrl: z.string().url("Invalid card banner URL").optional(),
  detailsBannerUrl: z.string().url("Invalid details banner URL").optional(),
  isPremium: z.boolean().optional(),
  isRepairingService: z.boolean().optional(),
  isShowHome: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  userId: z.string().optional(),
  addons: z.array(z.string()).optional(),
});

export type UpdateCategoryType = z.infer<typeof updateCategorySchema>;
