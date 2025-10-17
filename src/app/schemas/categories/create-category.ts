// src/app/schemas/categories/create-category.ts
import z from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  tagline: z.string().optional(),
  description: z.string().optional(),
  cardBannerUrl: z.string().url("Invalid card banner URL"),
  detailsBannerUrl: z.string().url("Invalid details banner URL"),
  isPremium: z.boolean().optional(),
  isRepairingService: z.boolean().optional(),
  isShowHome: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  userId: z.string().optional(),
  addons: z.array(z.string()).optional(),
});

export type CreateCategoryType = z.infer<typeof createCategorySchema>;
