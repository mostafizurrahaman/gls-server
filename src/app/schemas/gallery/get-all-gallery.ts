import { z } from "zod";

export const getAllGalleryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  categoryId: z.string().uuid("Invalid category ID format").optional(),
  search: z.string().optional(),
  isActive: z.boolean().optional(),
  sortBy: z.enum(["createdAt", "caption"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type GetAllGalleryQueryType = z.infer<typeof getAllGalleryQuerySchema>;
