"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { CATEGORY_COLORS } from "@/data/seed";
import { useFinance } from "@/context/FinanceContext";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { CategoryId, Transaction, TransactionType } from "@/types/finance";

interface TransactionSectionProps {
  onEditTransaction: (tx: Transaction) => void;
}

const CATEGORIES: CategoryId[] = [
  "housing",
  "food",
  "transport",
  "education",
  "saas",
  "income",
];

export function TransactionSection({
  onEditTransaction,
}: TransactionSectionProps) {
  const {
    filteredTransactions,
    filters,
    setFilters,
    resetFilters,
    deleteTransaction,
    language,
    t,
    isHydrated,
  } = useFinance();

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.type !== "all" ||
    filters.category !== "all";

  return (
    <section className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#12121A] p-5 sm:p-6">
      {/* Header & Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-[#F3F4F6]">
            {t.transactions.title}
          </h2>
          <span className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-2.5 py-0.5 font-mono text-xs text-[#9CA3AF]">
            {isHydrated ? filteredTransactions.length : 0}{" "}
            {t.transactions.countSuffix}
          </span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              placeholder={t.transactions.searchPlaceholder}
              aria-label={t.transactions.searchPlaceholder}
              className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/60 outline-none transition-colors focus:border-[#6366F1]"
            />
          </div>

          {/* Type Select */}
          <select
            value={filters.type}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                type: e.target.value as "all" | TransactionType,
              }))
            }
            aria-label={t.transactions.allTypes}
            className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3 py-2 text-sm text-[#F3F4F6] outline-none transition-colors focus:border-[#6366F1]"
          >
            <option value="all">{t.transactions.allTypes}</option>
            <option value="income">{t.transactions.incomeOnly}</option>
            <option value="expense">{t.transactions.expenseOnly}</option>
          </select>

          {/* Category Select */}
          <select
            value={filters.category}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                category: e.target.value as "all" | CategoryId,
              }))
            }
            aria-label={t.transactions.allCategories}
            className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3 py-2 text-sm text-[#F3F4F6] outline-none transition-colors focus:border-[#6366F1]"
          >
            <option value="all">{t.transactions.allCategories}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3 py-2 text-xs font-medium text-[#22D3EE] transition-colors hover:border-[#22D3EE]/40"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t.transactions.resetFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {isHydrated && filteredTransactions.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(255,255,255,0.08)] bg-[#0A0A0F]/50 px-4 py-12 text-center">
          <p className="text-sm font-medium text-[#F3F4F6]">
            {t.transactions.emptyTitle}
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#9CA3AF]">
            {t.transactions.emptySubtitle}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/15 px-3.5 py-1.5 text-xs font-medium text-[#F3F4F6] transition-colors hover:bg-[#6366F1]/25"
            >
              {t.transactions.resetFilters}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="mt-5 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.08)] text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  <th className="pb-3 pr-4">{t.transactions.description}</th>
                  <th className="pb-3 pr-4">{t.transactions.category}</th>
                  <th className="pb-3 pr-4">{t.transactions.method}</th>
                  <th className="pb-3 pr-4">{t.transactions.date}</th>
                  <th className="pb-3 pr-4 text-right">
                    {t.transactions.amount}
                  </th>
                  <th className="pb-3 text-right">{t.transactions.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,255,255,0.06)] text-sm">
                <AnimatePresence initial={false}>
                  {filteredTransactions.map((tx) => {
                    const isIncome = tx.type === "income";
                    const catColor = CATEGORY_COLORS[tx.category] ?? "#6366F1";

                    return (
                      <motion.tr
                        key={tx.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="group transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                isIncome
                                  ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                                  : "border-rose-500/25 bg-rose-500/10 text-rose-400"
                              }`}
                            >
                              {isIncome ? (
                                <ArrowUpRight className="h-4 w-4" />
                              ) : (
                                <ArrowDownLeft className="h-4 w-4" />
                              )}
                            </div>
                            <span className="font-medium text-[#F3F4F6]">
                              {tx.description}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 pr-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-2.5 py-1 text-xs font-medium text-[#F3F4F6]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: catColor }}
                            />
                            {t.categories[tx.category]}
                          </span>
                        </td>

                        <td className="py-3.5 pr-4">
                          <span className="rounded-md border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-2 py-0.5 font-mono text-xs text-[#9CA3AF]">
                            {t.methods[tx.method]}
                          </span>
                        </td>

                        <td className="py-3.5 pr-4 font-mono text-xs text-[#9CA3AF]">
                          {formatDate(tx.date, language)}
                        </td>

                        <td
                          className={`py-3.5 pr-4 text-right font-mono text-sm font-semibold ${
                            isIncome ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {isIncome ? "+" : "-"}{" "}
                          {formatCurrency(tx.amount, language)}
                        </td>

                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onEditTransaction(tx)}
                              title={t.transactions.edit}
                              aria-label={`${t.transactions.edit} ${tx.description}`}
                              className="rounded-lg p-1.5 text-[#9CA3AF] transition-colors hover:bg-[#6366F1]/15 hover:text-[#F3F4F6]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTransaction(tx.id)}
                              title={t.transactions.delete}
                              aria-label={`${t.transactions.delete} ${tx.description}`}
                              className="rounded-lg p-1.5 text-[#9CA3AF] transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="mt-5 space-y-3 md:hidden">
            {filteredTransactions.map((tx) => {
              const isIncome = tx.type === "income";
              const catColor = CATEGORY_COLORS[tx.category] ?? "#6366F1";

              return (
                <div
                  key={tx.id}
                  className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                          isIncome
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                            : "border-rose-500/25 bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="h-4 w-4" />
                        ) : (
                          <ArrowDownLeft className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#F3F4F6]">
                          {tx.description}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#9CA3AF]">
                          {formatDate(tx.date, language)}
                        </p>
                      </div>
                    </div>

                    <p
                      className={`shrink-0 font-mono text-sm font-semibold ${
                        isIncome ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {isIncome ? "+" : "-"}{" "}
                      {formatCurrency(tx.amount, language)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[rgba(255,255,255,0.06)] pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(255,255,255,0.08)] bg-[#12121A] px-2.5 py-0.5 text-xs text-[#F3F4F6]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: catColor }}
                        />
                        {t.categories[tx.category]}
                      </span>
                      <span className="rounded-md border border-[rgba(255,255,255,0.08)] bg-[#12121A] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
                        {t.methods[tx.method]}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditTransaction(tx)}
                        aria-label={`${t.transactions.edit} ${tx.description}`}
                        className="rounded-lg p-1.5 text-[#9CA3AF] hover:bg-[#6366F1]/15 hover:text-[#F3F4F6]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTransaction(tx.id)}
                        aria-label={`${t.transactions.delete} ${tx.description}`}
                        className="rounded-lg p-1.5 text-[#9CA3AF] hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
