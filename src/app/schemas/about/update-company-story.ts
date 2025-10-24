import { z } from "zod";

export const updateCompanyStorySchema = z.object({
  title: z
    .string()
    .max(255, "Title too long")
    .transform((val) => val?.trim())
    .optional(),
  content: z
    .string()
    .min(1, "Content is required")
    .transform((val) => val.trim()),
  leftImageId: z.string().uuid("Invalid image ID").nullable().optional(),
  isActive: z.boolean().optional(),
});

export type UpdateCompanyStoryType = z.infer<typeof updateCompanyStorySchema>;
