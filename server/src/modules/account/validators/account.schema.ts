import { z } from "zod";

const decimalString = z
  .string()
  .regex(/^-?\d+(\.\d{1,4})?$/, "Invalid monetary amount");

export const createAccountSchema = z.object({
  name: z.string().trim().min(1).max(80),
  type: z.enum(["CASH", "BANK", "WALLET", "OTHER"]),
  currencyId: z.number().int().positive(),
  openingBalance: decimalString.optional().default("0"),
  note: z.string().trim().max(500).nullable().optional(),
});

export const updateAccountSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    type: z.enum(["CASH", "BANK", "WALLET", "OTHER"]).optional(),
    currencyId: z.number().int().positive().optional(),
    openingBalance: decimalString.optional(),
    note: z.string().trim().max(500).nullable().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided",
  );

export const accountIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
