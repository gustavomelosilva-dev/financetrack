"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useFinance } from "@/context/FinanceContext";

interface HeaderProps {
  onNewTransaction: () => void;
}

export function Header({ onNewTransaction }: HeaderProps) {
  const {
    language,
    setLanguage,
    t,
    user,
    logout,
    restoreDemo,
    clearAllTransactions,
    transactions,
  } = useFinance();

  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    clearAllTransactions();
    setConfirmClear(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(255,255,255,0.08)] bg-[#0A0A0F]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-gradient-to-br from-[#6366F1]/25 to-[#22D3EE]/15 shadow-lg shadow-indigo-500/10">
            <Activity className="h-5 w-5 text-[#22D3EE]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-[#F3F4F6]">
                Finance<span className="text-[#6366F1]">Track</span>
              </span>
              <span className="hidden rounded-full border border-[rgba(255,255,255,0.08)] bg-[#12121A] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#22D3EE] sm:inline-block">
                v1.0
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF]">{t.brand.subtitle}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Discreet Demo Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={restoreDemo}
              title={t.header.restoreDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#12121A] px-2.5 py-2 text-xs font-medium text-[#9CA3AF] transition-colors hover:border-[rgba(255,255,255,0.16)] hover:text-[#F3F4F6]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.header.restoreDemo}</span>
            </button>

            {transactions.length > 0 && (
              <button
                type="button"
                onClick={handleClearClick}
                title={t.header.clearAll}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                  confirmClear
                    ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                    : "border-[rgba(255,255,255,0.08)] bg-[#12121A] text-[#9CA3AF] hover:border-rose-500/30 hover:text-rose-400"
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {confirmClear ? t.header.confirmClear : t.header.clearAll}
                </span>
              </button>
            )}
          </div>

          {/* Bilingual Toggle PT | EN */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#12121A] p-1 font-mono text-xs"
          >
            {(["pt", "en"] as const).map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`relative rounded-md px-2.5 py-1 font-semibold uppercase transition-colors ${
                    active
                      ? "text-[#F3F4F6]"
                      : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-md bg-[#6366F1]/25 ring-1 ring-[#6366F1]/50"
                    />
                  )}
                  <span className="relative z-10">{lang}</span>
                </button>
              );
            })}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onNewTransaction}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6366F1] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-[#5558E6] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.header.newTransaction}</span>
          </button>

          {/* User & Logout */}
          {user && (
            <button
              type="button"
              onClick={() => void logout()}
              title={`${user.name} · ${t.header.logout}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#12121A] px-3 py-2 text-xs font-medium text-[#9CA3AF] transition-colors hover:border-rose-500/30 hover:text-rose-300"
            >
              <span className="hidden max-w-[110px] truncate text-[#F3F4F6] lg:inline">
                {user.name.split(" ")[0]}
              </span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
