"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Wallet,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { formatCurrency } from "@/lib/formatters";

export function SummaryCards() {
  const { summary, language, t, isHydrated } = useFinance();

  const cards = [
    {
      id: "balance",
      label: t.summary.currentBalance,
      value: isHydrated ? formatCurrency(summary.currentBalance, language) : "—",
      subtitle: t.summary.allTime,
      icon: Wallet,
      accentClass:
        summary.currentBalance >= 0 ? "text-[#22D3EE]" : "text-rose-400",
      iconBg: "bg-[#22D3EE]/10 border-[#22D3EE]/25",
      valueColor:
        summary.currentBalance >= 0 ? "text-[#F3F4F6]" : "text-rose-400",
    },
    {
      id: "income",
      label: t.summary.monthlyIncome,
      value: isHydrated ? formatCurrency(summary.monthlyIncome, language) : "—",
      subtitle: t.summary.currentMonth,
      icon: ArrowUpRight,
      accentClass: "text-emerald-400",
      iconBg: "bg-emerald-500/10 border-emerald-500/25",
      valueColor: "text-emerald-400",
    },
    {
      id: "expenses",
      label: t.summary.monthlyExpenses,
      value: isHydrated
        ? formatCurrency(summary.monthlyExpenses, language)
        : "—",
      subtitle: t.summary.currentMonth,
      icon: ArrowDownRight,
      accentClass: "text-rose-400",
      iconBg: "bg-rose-500/10 border-rose-500/25",
      valueColor: "text-rose-400",
    },
    {
      id: "savings",
      label: t.summary.savingsRate,
      value: isHydrated ? `${summary.savingsRate.toFixed(1)}%` : "—",
      subtitle:
        summary.savingsRate >= 0
          ? t.summary.ofIncomeSaved
          : t.summary.negativeRate,
      icon: PiggyBank,
      accentClass:
        summary.savingsRate >= 0 ? "text-[#6366F1]" : "text-rose-400",
      iconBg: "bg-[#6366F1]/15 border-[#6366F1]/30",
      valueColor:
        summary.savingsRate >= 0 ? "text-[#F3F4F6]" : "text-rose-400",
    },
  ];

  return (
    <section
      aria-label="Executive summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: index * 0.05 }}
            className="group relative overflow-hidden rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#12121A] p-5 transition-colors hover:border-[rgba(255,255,255,0.16)]"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-medium uppercase tracking-wider text-[#9CA3AF]">
                {card.label}
              </span>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.iconBg}`}
              >
                <Icon className={`h-4 w-4 ${card.accentClass}`} />
              </div>
            </div>

            <div className="mt-3">
              <p
                className={`font-mono text-2xl font-bold tracking-tight sm:text-[26px] ${card.valueColor}`}
              >
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">{card.subtitle}</p>
            </div>
          </motion.div>
        );
      })}
    </section>
  );
}
