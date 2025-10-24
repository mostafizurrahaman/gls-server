import { z } from "zod";

export const createGallerySchema = z.object({
  categoryId: z.string().uuid("Invalid category ID format").optional(),
  image: z.object({
    url: z.string().url("Invalid image URL"),
    publicId: z.string().min(1, "Image public ID is required"),
    folder: z.string().optional(),
    altText: z.string().optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    format: z.string().optional(),
    size: z.number().int().positive().optional(),
  }),
  caption: z
    .string()
    .max(255, "Caption too long (max 255 characters)")
    .transform((val) => val.trim())
    .optional(),
  isActive: z.boolean().default(true),
});

export type CreateGalleryType = z.infer<typeof createGallerySchema>;
