// src/app/schemas/category-add-ons/remove-category-add-on.ts
import z from "zod";

export const removeCategoryAddOnParamsSchema = z.object({
  id: z.string().min(1, "Category ID is required"),
});

export const removeCategoryAddOnBodySchema = z
  .object({
    addonIds: z.array(z.string()).optional(),
    addonTexts: z.array(z.string()).optional(),
    softDelete: z.boolean().optional(),
  })
  .refine((data) => data.addonIds || data.addonTexts, {
    message: "Either addonIds or addonTexts must be provided",
    path: ["addonIds"],
  });

export type RemoveCategoryAddOnParamsType = z.infer<
  typeof removeCategoryAddOnParamsSchema
>;
export type RemoveCategoryAddOnBodyType = z.infer<
  typeof removeCategoryAddOnBodySchema
>;
