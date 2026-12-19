import { CategoryId, Transaction } from "@/types/finance";

export const CATEGORY_COLORS: Record<CategoryId, string> = {
  housing: "#6366F1",
  food: "#22D3EE",
  transport: "#F59E0B",
  education: "#A855F7",
  saas: "#EC4899",
  income: "#10B981",
};

function formatDateOffset(monthsAgo: number, day: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
  const yyyy = target.getFullYear();
  const mm = String(target.getMonth() + 1).padStart(2, "0");
  const dd = String(target.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getSeedTransactions(): Transaction[] {
  return [
    {
      id: "seed-1",
      description: "Salário Full Stack & Consultoria",
      type: "income",
      amount: 8500,
      category: "income",
      date: formatDateOffset(0, 5),
      method: "transfer",
    },
    {
      id: "seed-2",
      description: "Aluguel Apartamento + Condomínio",
      type: "expense",
      amount: 2150,
      category: "housing",
      date: formatDateOffset(0, 7),
      method: "pix",
    },
    {
      id: "seed-3",
      description: "Cursor Pro + OpenAI API",
      type: "expense",
      amount: 245,
      category: "saas",
      date: formatDateOffset(0, 10),
      method: "card",
    },
    {
      id: "seed-4",
      description: "Supermercado & Hortifrúti",
      type: "expense",
      amount: 780,
      category: "food",
      date: formatDateOffset(0, 12),
      method: "debit",
    },
    {
      id: "seed-5",
      description: "Projeto Freelance Next.js",
      type: "income",
      amount: 2400,
      category: "income",
      date: formatDateOffset(0, 15),
      method: "pix",
    },
    {
      id: "seed-6",
      description: "Pós-graduação Engenharia de Software",
      type: "expense",
      amount: 690,
      category: "education",
      date: formatDateOffset(1, 18),
      method: "card",
    },
    {
      id: "seed-7",
      description: "Mobilidade Urbana & Combustível",
      type: "expense",
      amount: 390,
      category: "transport",
      date: formatDateOffset(1, 22),
      method: "debit",
    },
    {
      id: "seed-8",
      description: "Salário Mensal + Bônus Performance",
      type: "income",
      amount: 7900,
      category: "income",
      date: formatDateOffset(2, 5),
      method: "transfer",
    },
  ];
}
