import { z } from "zod";

const categoryTypeSchema = z.enum(["INCOME", "EXPENSE"]);

const categoryFields = {
  name: z.string().trim().min(1).max(80),
  type: categoryTypeSchema,
  icon: z.string().trim().min(1).max(50).nullable().optional(),
  color: z.string().trim().min(1).max(30).nullable().optional(),
};

export const createCategorySchema = z.object(categoryFields);

export const updateCategorySchema = z
  .object({
    name: categoryFields.name.optional(),
    type: categoryFields.type.optional(),
    icon: categoryFields.icon,
    color: categoryFields.color,
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided",
  );

export const categoryIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const categoryListQuerySchema = z.object({
  type: categoryTypeSchema.optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryType = z.infer<typeof categoryTypeSchema>;
