// src/app/schemas/categories/get-bulk-category-detail-for-export.ts
import z from "zod";

export const getBulkCategoriesQuerySchema = z.object({
  ids: z.string().optional(),
  isActive: z.enum(["true", "false"]).optional(),
  isPremium: z.enum(["true", "false"]).optional(),
  isRepairingService: z.enum(["true", "false"]).optional(),
  isShowHome: z.enum(["true", "false"]).optional(),
});

export type GetBulkCategoriesQueryType = z.infer<
  typeof getBulkCategoriesQuerySchema
>;
