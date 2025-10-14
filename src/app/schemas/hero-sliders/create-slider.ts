import * as z from "zod";
// Common timestamp schema (you can reuse this in other models)
export const timestampSchema = {
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
};

// Base schema for hero slider
export const createHeroSliderSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(255, "Title cannot exceed 255 characters"),
  subtitle: z
    .string()
    .max(255, "Subtitle cannot exceed 255 characters")
    .optional(),
  buttonText: z.string().max(100, "Button text too long").optional(),
  buttonUrl: z
    .string()
    .url("Invalid URL format")
    .max(255, "Button URL too long")
    .optional(),
  imageUrl: z
    .string()
    .url("Image URL must be valid")
    .min(1, "Image is required"),
  isActive: z.boolean().default(true),
  orderNumber: z
    .number()
    .int("Order number must be an integer")
    .min(1, "Order number is required"),

  userId: z.string().optional().nullable(),
});

export type createHeroSliderType = (typeof createHeroSliderSchema)["_output"];

// ✅ For update (PATCH)
export const updateHeroSliderSchema = createHeroSliderSchema.partial();
