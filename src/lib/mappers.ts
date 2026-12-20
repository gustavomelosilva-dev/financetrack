import {
  CurrencyCode,
  PaymentMethod,
  Transaction as PrismaTransaction,
  TransactionCategory,
  TransactionType,
} from "@prisma/client";
import {
  CategoryId,
  Currency,
  PaymentMethodId,
  Transaction,
  TransactionType as ClientTransactionType,
} from "@/types/finance";

const TYPE_TO_CLIENT: Record<TransactionType, ClientTransactionType> = {
  INCOME: "income",
  EXPENSE: "expense",
};

const TYPE_TO_DB: Record<ClientTransactionType, TransactionType> = {
  income: "INCOME",
  expense: "EXPENSE",
};

const CATEGORY_TO_CLIENT: Record<TransactionCategory, CategoryId> = {
  HOUSING: "housing",
  FOOD: "food",
  TRANSPORT: "transport",
  EDUCATION: "education",
  SAAS: "saas",
  INCOME: "income",
};

const CATEGORY_TO_DB: Record<CategoryId, TransactionCategory> = {
  housing: "HOUSING",
  food: "FOOD",
  transport: "TRANSPORT",
  education: "EDUCATION",
  saas: "SAAS",
  income: "INCOME",
};

const METHOD_TO_CLIENT: Record<PaymentMethod, PaymentMethodId> = {
  PIX: "pix",
  CARD: "card",
  DEBIT: "debit",
  TRANSFER: "transfer",
};

const METHOD_TO_DB: Record<PaymentMethodId, PaymentMethod> = {
  pix: "PIX",
  card: "CARD",
  debit: "DEBIT",
  transfer: "TRANSFER",
};

export function toClientTransaction(row: PrismaTransaction): Transaction {
  return {
    id: row.id,
    description: row.description,
    type: TYPE_TO_CLIENT[row.type],
    amount: row.amountCents / 100,
    amountCents: row.amountCents,
    currency: row.currency as Currency,
    category: CATEGORY_TO_CLIENT[row.category],
    method: METHOD_TO_CLIENT[row.method],
    date: row.date.toISOString().slice(0, 10),
  };
}

export function toDbType(type: ClientTransactionType): TransactionType {
  return TYPE_TO_DB[type];
}

export function toDbCategory(category: CategoryId): TransactionCategory {
  return CATEGORY_TO_DB[category];
}

export function toDbMethod(method: PaymentMethodId): PaymentMethod {
  return METHOD_TO_DB[method];
}

export function toDbCurrency(currency: Currency): CurrencyCode {
  return currency;
}

export function toUtcDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}
