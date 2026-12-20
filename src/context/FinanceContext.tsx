"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CATEGORY_COLORS } from "@/data/seed";
import { TRANSLATIONS, TranslationDictionary } from "@/data/translations";
import { formatMonthLabel } from "@/lib/formatters";
import {
  AuthUser,
  CategoryBreakdownItem,
  CategoryId,
  Language,
  MonthlyChartPoint,
  PaymentMethodId,
  Transaction,
  TransactionFilters,
  TransactionType,
} from "@/types/finance";

const LANG_STORAGE_KEY = "financetrack_language_v1";

interface SummaryMetrics {
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
}

export interface TransactionInput {
  description: string;
  type: TransactionType;
  amountCents: number;
  currency: "BRL" | "USD";
  category: CategoryId;
  method: PaymentMethodId;
  date: string;
}

interface FinanceContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;
  isHydrated: boolean;
  isAuthLoading: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  filters: TransactionFilters;
  setFilters: React.Dispatch<React.SetStateAction<TransactionFilters>>;
  resetFilters: () => void;
  addTransaction: (tx: TransactionInput) => Promise<void>;
  updateTransaction: (id: string, tx: TransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  restoreDemo: () => Promise<void>;
  clearAllTransactions: () => Promise<void>;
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

function mapInputToApiPayload(tx: TransactionInput) {
  return {
    description: tx.description,
    type: tx.type === "income" ? "INCOME" : "EXPENSE",
    amountCents: tx.amountCents,
    currency: tx.currency,
    category: tx.category.toUpperCase(),
    method: tx.method.toUpperCase(),
    date: tx.date,
  };
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("pt");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const loadTransactions = useCallback(async () => {
    const res = await fetch("/api/transactions", { cache: "no-store" });
    if (!res.ok) {
      setTransactions([]);
      return;
    }
    const data = (await res.json()) as { transactions?: Transaction[] };
    setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
  }, []);

  // Hydrate UI language preference from localStorage and session from /api/auth/me
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "pt" || savedLang === "en") {
        setLanguageState(savedLang);
      }
    } catch {
      // Ignore storage restrictions
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!cancelled && res.ok) {
          const data = (await res.json()) as { user?: AuthUser };
          if (data.user) {
            setUser(data.user);
            await loadTransactions();
          }
        }
      } catch {
        // Leave user unauthenticated on network failure
      } finally {
        if (!cancelled) {
          setIsAuthLoading(false);
          setIsHydrated(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadTransactions]);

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

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error ?? "Authentication failed");
      }

      setUser(data.user);
      await loadTransactions();
    },
    [loadTransactions]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error ?? "Registration failed");
      }

      setUser(data.user);
      await loadTransactions();
    },
    [loadTransactions]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setTransactions([]);
    setFilters(DEFAULT_FILTERS);
  }, []);

  const addTransaction = useCallback(async (tx: TransactionInput) => {
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mapInputToApiPayload(tx)),
    });

    const data = (await res.json()) as {
      transaction?: Transaction;
      error?: string;
    };
    if (!res.ok || !data.transaction) {
      throw new Error(data.error ?? "Failed to create transaction");
    }

    setTransactions((prev) =>
      [data.transaction!, ...prev].sort((a, b) => b.date.localeCompare(a.date))
    );
  }, []);

  const updateTransaction = useCallback(
    async (id: string, tx: TransactionInput) => {
      const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mapInputToApiPayload(tx)),
      });

      const data = (await res.json()) as {
        transaction?: Transaction;
        error?: string;
      };
      if (!res.ok || !data.transaction) {
        throw new Error(data.error ?? "Failed to update transaction");
      }

      setTransactions((prev) =>
        prev
          .map((item) => (item.id === id ? data.transaction! : item))
          .sort((a, b) => b.date.localeCompare(a.date))
      );
    },
    []
  );

  const deleteTransaction = useCallback(async (id: string) => {
    const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error ?? "Failed to delete transaction");
    }

    setTransactions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const restoreDemo = useCallback(async () => {
    const res = await fetch("/api/transactions/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore" }),
    });

    if (!res.ok) return;
    const data = (await res.json()) as { transactions?: Transaction[] };
    setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
    setFilters(DEFAULT_FILTERS);
  }, []);

  const clearAllTransactions = useCallback(async () => {
    const res = await fetch("/api/transactions/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clear" }),
    });

    if (!res.ok) return;
    setTransactions([]);
  }, []);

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

    let totalIncomeCents = 0;
    let totalExpenseCents = 0;
    let monthlyIncomeCents = 0;
    let monthlyExpenseCents = 0;

    for (const tx of transactions) {
      if (tx.type === "income") {
        totalIncomeCents += tx.amountCents;
        if (tx.date.startsWith(currentMonthKey)) {
          monthlyIncomeCents += tx.amountCents;
        }
      } else {
        totalExpenseCents += tx.amountCents;
        if (tx.date.startsWith(currentMonthKey)) {
          monthlyExpenseCents += tx.amountCents;
        }
      }
    }

    const currentBalance = (totalIncomeCents - totalExpenseCents) / 100;
    const monthlyIncome = monthlyIncomeCents / 100;
    const monthlyExpenses = monthlyExpenseCents / 100;
    const savingsRate =
      monthlyIncomeCents > 0
        ? Math.round(
            ((monthlyIncomeCents - monthlyExpenseCents) / monthlyIncomeCents) *
              1000
          ) / 10
        : 0;

    return {
      currentBalance,
      monthlyIncome,
      monthlyExpenses,
      savingsRate,
    };
  }, [transactions]);

  const monthlyData = useMemo<MonthlyChartPoint[]>(() => {
    const map = new Map<string, { incomeCents: number; expenseCents: number }>();

    for (const tx of transactions) {
      const monthKey = tx.date.slice(0, 7);
      if (!monthKey || monthKey.length < 7) continue;
      const entry = map.get(monthKey) ?? { incomeCents: 0, expenseCents: 0 };
      if (tx.type === "income") {
        entry.incomeCents += tx.amountCents;
      } else {
        entry.expenseCents += tx.amountCents;
      }
      map.set(monthKey, entry);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([monthKey, values]) => ({
        monthKey,
        label: formatMonthLabel(monthKey, language),
        income: values.incomeCents / 100,
        expense: values.expenseCents / 100,
      }));
  }, [transactions, language]);

  const categoryBreakdown = useMemo<CategoryBreakdownItem[]>(() => {
    const totals = new Map<CategoryId, number>();
    let grandTotalCents = 0;

    for (const tx of transactions) {
      if (tx.type !== "expense") continue;
      totals.set(
        tx.category,
        (totals.get(tx.category) ?? 0) + tx.amountCents
      );
      grandTotalCents += tx.amountCents;
    }

    if (grandTotalCents <= 0) return [];

    return Array.from(totals.entries())
      .sort(([, a], [, b]) => b - a)
      .map(([category, cents]) => ({
        category,
        amount: cents / 100,
        percentage: Math.round((cents / grandTotalCents) * 1000) / 10,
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
        isAuthLoading,
        user,
        login,
        register,
        logout,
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
