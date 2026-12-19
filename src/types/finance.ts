export type Language = "pt" | "en";

export type TransactionType = "income" | "expense";

export type CategoryId =
  | "housing"
  | "food"
  | "transport"
  | "education"
  | "saas"
  | "income";

export type PaymentMethodId = "pix" | "card" | "debit" | "transfer";

export interface Transaction {
  id: string;
  description: string;
  type: TransactionType;
  /** Amount stored in base currency (BRL) */
  amount: number;
  category: CategoryId;
  /** ISO date string YYYY-MM-DD */
  date: string;
  method: PaymentMethodId;
}

export interface TransactionFilters {
  search: string;
  type: "all" | TransactionType;
  category: "all" | CategoryId;
}

export interface MonthlyChartPoint {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
}

export interface CategoryBreakdownItem {
  category: CategoryId;
  amount: number;
  percentage: number;
  color: string;
}
