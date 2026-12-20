import { z } from "zod";
import { isValidIsoDate, MAX_AMOUNT_BRL, MAX_DESCRIPTION_LENGTH, sanitizeText } from "@/lib/validation";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must have at least 2 characters")
    .max(100, "Name is too long")
    .transform((v) => v.replace(/[\u0000-\u001F\u007F]/g, "").trim()),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254, "Email is too long"),
  password: z
    .string()
    .min(8, "Password must have at least 8 characters")
    .max(128, "Password is too long"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254, "Email is too long"),
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export const transactionTypeSchema = z.enum(["INCOME", "EXPENSE"]);
export const currencySchema = z.enum(["BRL", "USD"]);
export const categorySchema = z.enum([
  "HOUSING",
  "FOOD",
  "TRANSPORT",
  "EDUCATION",
  "SAAS",
  "INCOME",
]);
export const methodSchema = z.enum(["PIX", "CARD", "DEBIT", "TRANSFER"]);

const MAX_AMOUNT_CENTS = MAX_AMOUNT_BRL * 100;

export const createTransactionSchema = z.object({
  description: z
    .string()
    .transform((val) => sanitizeText(val))
    .refine((val) => val.length >= 1 && val.length <= MAX_DESCRIPTION_LENGTH, {
      message: "Description is required and must be <= 120 characters",
    }),
  type: transactionTypeSchema,
  amountCents: z
    .number()
    .int("Amount must be an integer in cents")
    .positive("Amount must be positive")
    .max(MAX_AMOUNT_CENTS, "Amount exceeds maximum allowed"),
  currency: currencySchema.default("BRL"),
  category: categorySchema,
  method: methodSchema,
  date: z
    .string()
    .refine((val) => isValidIsoDate(val), {
      message: "Invalid ISO date (YYYY-MM-DD)",
    }),
});

export const updateTransactionSchema = createTransactionSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided for update" }
);

export const transactionQuerySchema = z.object({
  type: z.enum(["all", "INCOME", "EXPENSE"]).optional(),
  category: z
    .enum(["all", "HOUSING", "FOOD", "TRANSPORT", "EDUCATION", "SAAS", "INCOME"])
    .optional(),
  search: z.string().max(120).optional(),
});

export const demoActionSchema = z.object({
  action: z.enum(["restore", "clear"]),
});
