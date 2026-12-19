"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CATEGORY_COLORS, getSeedTransactions } from "@/data/seed";
import { TRANSLATIONS, TranslationDictionary } from "@/data/translations";
import { formatMonthLabel } from "@/lib/formatters";
import {
  sanitizeStoredTransactions,
  sanitizeText,
} from "@/lib/validation";
import {
  CategoryBreakdownItem,
  CategoryId,
  Language,
  MonthlyChartPoint,
  Transaction,
  TransactionFilters,
} from "@/types/finance";

const STORAGE_KEY = "financetrack_transactions_v1";
const LANG_STORAGE_KEY = "financetrack_language_v1";

interface SummaryMetrics {
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
}

interface FinanceContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;
  isHydrated: boolean;
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  filters: TransactionFilters;
  setFilters: React.Dispatch<React.SetStateAction<TransactionFilters>>;
  resetFilters: () => void;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, tx: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  restoreDemo: () => void;
  clearAllTransactions: () => void;
  summary: SummaryMetrics;
  monthlyData: MonthlyChartPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
}

const DEFAULT_FILTERS: TransactionFilters = {
  search: "",
  type: "all",
  category: "all",
};

const FinanceContext = createContext<FinanceContextValue | undefined>(
  undefined
);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("pt");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate safely on the client to prevent SSR/hydration mismatches
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "pt" || savedLang === "en") {
        setLanguageState(savedLang);
      }

      const rawTx = window.localStorage.getItem(STORAGE_KEY);
      if (rawTx === null) {
        const seed = getSeedTransactions();
        setTransactions(seed);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      } else {
        const parsed: unknown = JSON.parse(rawTx);
        const validated = sanitizeStoredTransactions(parsed);
        if (validated !== null) {
          setTransactions(validated);
          if (validated.length !== (Array.isArray(parsed) ? parsed.length : 0)) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
          }
        } else {
          const seed = getSeedTransactions();
          setTransactions(seed);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        }
      }
    } catch {
      setTransactions(getSeedTransactions());
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const persistTransactions = useCallback((next: Transaction[]) => {
    setTransactions(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors in restricted environments
      }
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const addTransaction = useCallback(
    (tx: Omit<Transaction, "id">) => {
      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const cleanTx: Transaction = {
        ...tx,
        id,
        description: sanitizeText(tx.description),
        amount: Math.round(tx.amount * 100) / 100,
      };

      const next = [cleanTx, ...transactions].sort((a, b) =>
        b.date.localeCompare(a.date)
      );
      persistTransactions(next);
    },
    [transactions, persistTransactions]
  );

  const updateTransaction = useCallback(
    (id: string, tx: Omit<Transaction, "id">) => {
      const cleanTx: Omit<Transaction, "id"> = {
        ...tx,
        description: sanitizeText(tx.description),
        amount: Math.round(tx.amount * 100) / 100,
      };

      const next = transactions
        .map((item) => (item.id === id ? { ...cleanTx, id } : item))
        .sort((a, b) => b.date.localeCompare(a.date));
      persistTransactions(next);
    },
    [transactions, persistTransactions]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      const next = transactions.filter((item) => item.id !== id);
      persistTransactions(next);
    },
    [transactions, persistTransactions]
  );

  const restoreDemo = useCallback(() => {
    const seed = getSeedTransactions().sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    persistTransactions(seed);
    setFilters(DEFAULT_FILTERS);
  }, [persistTransactions]);

  const clearAllTransactions = useCallback(() => {
    persistTransactions([]);
  }, [persistTransactions]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const filteredTransactions = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((tx) => {
        if (filters.type !== "all" && tx.type !== filters.type) return false;
        if (filters.category !== "all" && tx.category !== filters.category)
          return false;
        if (query && !tx.description.toLowerCase().includes(query)) return false;
        return true;
      });
  }, [transactions, filters]);

  const summary = useMemo<SummaryMetrics>(() => {
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;

    let totalIncome = 0;
    let totalExpenses = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    for (const tx of transactions) {
      if (tx.type === "income") {
        totalIncome += tx.amount;
        if (tx.date.startsWith(currentMonthKey)) {
          monthlyIncome += tx.amount;
        }
      } else {
        totalExpenses += tx.amount;
        if (tx.date.startsWith(currentMonthKey)) {
          monthlyExpenses += tx.amount;
        }
      }
    }

    const currentBalance = totalIncome - totalExpenses;
    const savingsRate =
      monthlyIncome > 0
        ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 1000) /
          10
        : 0;

    return {
      currentBalance,
      monthlyIncome,
      monthlyExpenses,
      savingsRate,
    };
  }, [transactions]);

  const monthlyData = useMemo<MonthlyChartPoint[]>(() => {
    const map = new Map<string, { income: number; expense: number }>();

    for (const tx of transactions) {
      const monthKey = tx.date.slice(0, 7);
      if (!monthKey || monthKey.length < 7) continue;
      const entry = map.get(monthKey) ?? { income: 0, expense: 0 };
      if (tx.type === "income") {
        entry.income += tx.amount;
      } else {
        entry.expense += tx.amount;
      }
      map.set(monthKey, entry);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([monthKey, values]) => ({
        monthKey,
        label: formatMonthLabel(monthKey, language),
        income: values.income,
        expense: values.expense,
      }));
  }, [transactions, language]);

  const categoryBreakdown = useMemo<CategoryBreakdownItem[]>(() => {
    const totals = new Map<CategoryId, number>();
    let grandTotal = 0;

    for (const tx of transactions) {
      if (tx.type !== "expense") continue;
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      grandTotal += tx.amount;
    }

    if (grandTotal <= 0) return [];

    return Array.from(totals.entries())
      .sort(([, a], [, b]) => b - a)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: Math.round((amount / grandTotal) * 1000) / 10,
        color: CATEGORY_COLORS[category] ?? "#6366F1",
      }));
  }, [transactions]);

  const t = TRANSLATIONS[language];

  return (
    <FinanceContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isHydrated,
        transactions,
        filteredTransactions,
        filters,
        setFilters,
        resetFilters,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        restoreDemo,
        clearAllTransactions,
        summary,
        monthlyData,
        categoryBreakdown,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return ctx;
}
