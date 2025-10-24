import { z } from "zod";

export const updateSettingsSchema = z
  .object({
    siteTitle: z
      .string()
      .min(1, "Site title is required")
      .max(100, "Site title too long (max 100 characters)")
      .transform((val) => val.trim())
      .optional(),
    siteDescription: z
      .string()
      .max(500, "Site description too long (max 500 characters)")
      .transform((val) => val.trim())
      .optional(),
    logoImage: z
      .object({
        url: z.string().url("Invalid logo image URL"),
        publicId: z.string().min(1, "Logo image public ID is required"),
        folder: z.string().optional(),
        altText: z.string().optional(),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        format: z.string().optional(),
        size: z.number().int().positive().optional(),
      })
      .optional(),
    faviconImage: z
      .object({
        url: z.string().url("Invalid favicon image URL"),
        publicId: z.string().min(1, "Favicon image public ID is required"),
        folder: z.string().optional(),
        altText: z.string().optional(),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        format: z.string().optional(),
        size: z.number().int().positive().optional(),
      })
      .optional(),
    metaImage: z
      .object({
        url: z.string().url("Invalid meta image URL"),
        publicId: z.string().min(1, "Meta image public ID is required"),
        folder: z.string().optional(),
        altText: z.string().optional(),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        format: z.string().optional(),
        size: z.number().int().positive().optional(),
      })
      .optional(),
    contactEmail: z.string().email("Invalid email format").optional(),
    contactPhone: z.string().min(1, "Phone number is required").optional(),
    contactWhatsApp: z.string().optional(),
    officeAddress: z.string().min(1, "Office address is required").optional(),
    googleMapEmbedCode: z.string().optional(),
    socialMediaLinks: z
      .object({
        facebook: z.string().url().optional(),
        twitter: z.string().url().optional(),
        linkedin: z.string().url().optional(),
        instagram: z.string().url().optional(),
      })
      .optional(),
    businessHours: z.record(z.string(), z.string()).optional(),
    seoMetaTitle: z.string().max(255).optional(),
    seoMetaDescription: z.string().max(500).optional(),
    seoKeywords: z.string().max(500).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      // At least one field must be provided for update
      return Object.keys(data).length > 0;
    },
    {
      message: "At least one field must be provided for update",
    },
  );

export type UpdateSettingsType = z.infer<typeof updateSettingsSchema>;
