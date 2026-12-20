"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { toBaseBrlAmount, toDisplayAmount } from "@/lib/formatters";
import {
  isValidIsoDate,
  MAX_AMOUNT_BRL,
  MAX_DESCRIPTION_LENGTH,
  sanitizeText,
} from "@/lib/validation";
import {
  CategoryId,
  PaymentMethodId,
  Transaction,
  TransactionType,
} from "@/types/finance";

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  onClose: () => void;
}

const CATEGORIES: CategoryId[] = [
  "housing",
  "food",
  "transport",
  "education",
  "saas",
  "income",
];

const METHODS: PaymentMethodId[] = ["pix", "card", "debit", "transfer"];

function getTodayIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  onClose,
}: TransactionModalProps) {
  const { language, t, addTransaction, updateTransaction } = useFinance();

  const [description, setDescription] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<CategoryId>("housing");
  const [method, setMethod] = useState<PaymentMethodId>("pix");
  const [date, setDate] = useState(getTodayIso());
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTransaction) {
      setDescription(editingTransaction.description);
      setType(editingTransaction.type);
      setAmount(
        toDisplayAmount(editingTransaction.amount, language).toFixed(2)
      );
      setCategory(editingTransaction.category);
      setMethod(editingTransaction.method);
      setDate(editingTransaction.date);
    } else {
      setDescription("");
      setType("expense");
      setAmount("");
      setCategory("housing");
      setMethod("pix");
      setDate(getTodayIso());
    }
    setError("");
  }, [isOpen, editingTransaction, language]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === "income") {
      setCategory("income");
    } else if (category === "income") {
      setCategory("housing");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDescription = sanitizeText(description);
    const numericAmount = parseFloat(amount.replace(",", "."));
    const baseBrlAmount = toBaseBrlAmount(numericAmount, language);

    if (
      !cleanDescription ||
      !isValidIsoDate(date) ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      baseBrlAmount > MAX_AMOUNT_BRL
    ) {
      setError(t.modal.validationError);
      return;
    }

    const amountCents = Math.round(baseBrlAmount * 100);
    if (amountCents <= 0) {
      setError(t.modal.validationError);
      return;
    }

    const payload = {
      description: cleanDescription,
      type,
      amountCents,
      currency: "BRL" as const,
      category,
      method,
      date,
    };

    setIsSaving(true);
    setError("");
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload);
      } else {
        await addTransaction(payload);
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.modal.validationError
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#12121A] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] pb-4">
              <h2
                id="transaction-modal-title"
                className="text-lg font-semibold text-[#F3F4F6]"
              >
                {editingTransaction ? t.modal.editTitle : t.modal.createTitle}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-[#F3F4F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Type Segmented Control */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#9CA3AF]">
                  {t.modal.typeLabel}
                </label>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] p-1">
                  <button
                    type="button"
                    onClick={() => handleTypeChange("expense")}
                    className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                      type === "expense"
                        ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40"
                        : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                    }`}
                  >
                    {t.modal.expenseOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange("income")}
                    className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                      type === "income"
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                        : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                    }`}
                  >
                    {t.modal.incomeOption}
                  </button>
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="tx-description"
                  className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
                >
                  {t.modal.descriptionLabel}
                </label>
                <input
                  id="tx-description"
                  type="text"
                  maxLength={MAX_DESCRIPTION_LENGTH}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.modal.descriptionPlaceholder}
                  className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/50 outline-none transition-colors focus:border-[#6366F1]"
                />
              </div>

              {/* Amount & Date */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tx-amount"
                    className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
                  >
                    {t.modal.amountLabel}
                  </label>
                  <input
                    id="tx-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 font-mono text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/50 outline-none transition-colors focus:border-[#6366F1]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tx-date"
                    className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
                  >
                    {t.modal.dateLabel}
                  </label>
                  <input
                    id="tx-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 font-mono text-sm text-[#F3F4F6] outline-none transition-colors focus:border-[#6366F1]"
                  />
                </div>
              </div>

              {/* Category & Method */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tx-category"
                    className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
                  >
                    {t.modal.categoryLabel}
                  </label>
                  <select
                    id="tx-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryId)}
                    className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F3F4F6] outline-none transition-colors focus:border-[#6366F1]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tx-method"
                    className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
                  >
                    {t.modal.methodLabel}
                  </label>
                  <select
                    id="tx-method"
                    value={method}
                    onChange={(e) =>
                      setMethod(e.target.value as PaymentMethodId)
                    }
                    className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F3F4F6] outline-none transition-colors focus:border-[#6366F1]"
                  >
                    {METHODS.map((m) => (
                      <option key={m} value={m}>
                        {t.methods[m]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-[rgba(255,255,255,0.08)] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[rgba(255,255,255,0.08)] bg-transparent px-4 py-2 text-sm font-medium text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-[#F3F4F6]"
                >
                  {t.modal.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-[#6366F1] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-[#5558E6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {editingTransaction ? t.modal.save : t.modal.create}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
