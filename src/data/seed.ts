import {
  CurrencyCode,
  PaymentMethod,
  TransactionCategory,
  TransactionType,
} from "@prisma/client";
import { CategoryId } from "@/types/finance";

export const CATEGORY_COLORS: Record<CategoryId, string> = {
  housing: "#6366F1",
  food: "#22D3EE",
  transport: "#F59E0B",
  education: "#A855F7",
  saas: "#EC4899",
  income: "#10B981",
};

function formatUtcDateOffset(monthsAgo: number, day: number): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth() - monthsAgo, day));
}

export function getSeedTransactionsForDb(): Array<{
  description: string;
  type: TransactionType;
  amountCents: number;
  currency: CurrencyCode;
  category: TransactionCategory;
  method: PaymentMethod;
  date: Date;
}> {
  return [
    {
      description: "Salário Full Stack & Consultoria",
      type: "INCOME",
      amountCents: 850000,
      currency: "BRL",
      category: "INCOME",
      method: "TRANSFER",
      date: formatUtcDateOffset(0, 5),
    },
    {
      description: "Aluguel Apartamento + Condomínio",
      type: "EXPENSE",
      amountCents: 215000,
      currency: "BRL",
      category: "HOUSING",
      method: "PIX",
      date: formatUtcDateOffset(0, 7),
    },
    {
      description: "Cursor Pro + OpenAI API",
      type: "EXPENSE",
      amountCents: 24500,
      currency: "BRL",
      category: "SAAS",
      method: "CARD",
      date: formatUtcDateOffset(0, 10),
    },
    {
      description: "Supermercado & Hortifrúti",
      type: "EXPENSE",
      amountCents: 78000,
      currency: "BRL",
      category: "FOOD",
      method: "DEBIT",
      date: formatUtcDateOffset(0, 12),
    },
    {
      description: "Projeto Freelance Next.js",
      type: "INCOME",
      amountCents: 240000,
      currency: "BRL",
      category: "INCOME",
      method: "PIX",
      date: formatUtcDateOffset(0, 15),
    },
    {
      description: "Pós-graduação Engenharia de Software",
      type: "EXPENSE",
      amountCents: 69000,
      currency: "BRL",
      category: "EDUCATION",
      method: "CARD",
      date: formatUtcDateOffset(1, 18),
    },
    {
      description: "Mobilidade Urbana & Combustível",
      type: "EXPENSE",
      amountCents: 39000,
      currency: "BRL",
      category: "TRANSPORT",
      method: "DEBIT",
      date: formatUtcDateOffset(1, 22),
    },
    {
      description: "Salário Mensal + Bônus Performance",
      type: "INCOME",
      amountCents: 790000,
      currency: "BRL",
      category: "INCOME",
      method: "TRANSFER",
      date: formatUtcDateOffset(2, 5),
    },
  ];
}
