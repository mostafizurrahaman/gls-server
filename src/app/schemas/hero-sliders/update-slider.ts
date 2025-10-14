import * as z from "zod";

// Update schema for hero slider (all fields optional)
export const updateHeroSliderSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(255, "Title cannot exceed 255 characters")
    .optional(),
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
    .min(1, "Image is required")
    .optional(),
  isActive: z.boolean().optional(),
  orderNumber: z
    .number()
    .int("Order number must be an integer")
    .min(1, "Order number must be at least 1")
    .optional(),
});

export type updateHeroSliderType = (typeof updateHeroSliderSchema)["_output"];
