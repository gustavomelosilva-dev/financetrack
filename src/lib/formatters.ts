import { Language } from "@/types/finance";

export const USD_EXCHANGE_RATE = 5.5;

export function toDisplayAmount(amountInBrl: number, language: Language): number {
  return language === "en" ? amountInBrl / USD_EXCHANGE_RATE : amountInBrl;
}

export function toBaseBrlAmount(displayAmount: number, language: Language): number {
  return language === "en" ? displayAmount * USD_EXCHANGE_RATE : displayAmount;
}

export function formatCurrency(amountInBrl: number, language: Language): string {
  const value = toDisplayAmount(amountInBrl, language);
  const locale = language === "pt" ? "pt-BR" : "en-US";
  const currency = language === "pt" ? "BRL" : "USD";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCompactCurrency(
  amountInBrl: number,
  language: Language
): string {
  const value = toDisplayAmount(amountInBrl, language);
  const prefix = language === "pt" ? "R$" : "$";
  if (Math.abs(value) >= 1000) {
    return `${prefix}${(value / 1000).toFixed(1)}k`;
  }
  return `${prefix}${Math.round(value)}`;
}

export function formatDate(isoDate: string, language: Language): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : "en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatMonthLabel(monthKey: string, language: Language): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat(language === "pt" ? "pt-BR" : "en-US", {
    month: "short",
    year: "2-digit",
  }).format(date);
}
