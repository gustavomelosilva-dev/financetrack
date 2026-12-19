import {
  CategoryId,
  PaymentMethodId,
  Transaction,
  TransactionType,
} from "@/types/finance";

export const VALID_TYPES: readonly TransactionType[] = ["income", "expense"];
export const VALID_CATEGORIES: readonly CategoryId[] = [
  "housing",
  "food",
  "transport",
  "education",
  "saas",
  "income",
];
export const VALID_METHODS: readonly PaymentMethodId[] = [
  "pix",
  "card",
  "debit",
  "transfer",
];

export const MAX_DESCRIPTION_LENGTH = 120;
export const MAX_AMOUNT_BRL = 1_000_000_000;
export const MAX_STORED_TRANSACTIONS = 5000;

export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_DESCRIPTION_LENGTH);
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isValidTransaction(item: unknown): item is Transaction {
  if (!item || typeof item !== "object") return false;
  const record = item as Record<string, unknown>;

  if (
    typeof record.id !== "string" ||
    record.id.trim().length === 0 ||
    record.id.length > 100
  ) {
    return false;
  }

  if (typeof record.description !== "string") return false;
  const cleanDescription = sanitizeText(record.description);
  if (cleanDescription.length === 0) return false;

  if (
    typeof record.type !== "string" ||
    !VALID_TYPES.includes(record.type as TransactionType)
  ) {
    return false;
  }

  if (
    typeof record.amount !== "number" ||
    !Number.isFinite(record.amount) ||
    record.amount <= 0 ||
    record.amount > MAX_AMOUNT_BRL
  ) {
    return false;
  }

  if (
    typeof record.category !== "string" ||
    !VALID_CATEGORIES.includes(record.category as CategoryId)
  ) {
    return false;
  }

  if (
    typeof record.method !== "string" ||
    !VALID_METHODS.includes(record.method as PaymentMethodId)
  ) {
    return false;
  }

  if (typeof record.date !== "string" || !isValidIsoDate(record.date)) {
    return false;
  }

  return true;
}

export function sanitizeStoredTransactions(
  raw: unknown
): Transaction[] | null {
  if (!Array.isArray(raw)) return null;

  const validated: Transaction[] = [];
  for (const item of raw) {
    if (validated.length >= MAX_STORED_TRANSACTIONS) break;
    if (!isValidTransaction(item)) continue;

    validated.push({
      id: item.id.trim(),
      description: sanitizeText(item.description),
      type: item.type,
      amount: Math.round(item.amount * 100) / 100,
      category: item.category,
      date: item.date,
      method: item.method,
    });
  }

  return validated;
}
