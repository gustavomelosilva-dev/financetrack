"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, PieChart } from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { formatCompactCurrency, formatCurrency } from "@/lib/formatters";

export function AnalyticsSection() {
  const { monthlyData, categoryBreakdown, language, t, isHydrated } =
    useFinance();
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const maxMonthlyValue = Math.max(
    1,
    ...monthlyData.flatMap((d) => [d.income, d.expense])
  );

  const totalExpenseAmount = categoryBreakdown.reduce(
    (acc, item) => acc + item.amount,
    0
  );

  const activePoint = monthlyData.find((d) => d.monthKey === hoveredMonth);

  // SVG chart dimensions
  const chartHeight = 210;
  const chartWidth = 560;
  const padLeft = 56;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 32;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Monthly Cash Flow Chart */}
      <div className="flex flex-col justify-between rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#12121A] p-5 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#22D3EE]" />
              <h2 className="text-base font-semibold text-[#F3F4F6]">
                {t.charts.monthlyOverview}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">
              {t.charts.monthlySubtitle}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#22D3EE]" />
              <span className="text-[#9CA3AF]">{t.charts.income}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#6366F1]" />
              <span className="text-[#9CA3AF]">{t.charts.expenses}</span>
            </div>
          </div>
        </div>

        {/* Interactive Tooltip Bar */}
        <div className="mt-3 min-h-[28px]">
          {activePoint ? (
            <div className="inline-flex flex-wrap items-center gap-3 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3 py-1 font-mono text-xs">
              <span className="font-semibold uppercase text-[#F3F4F6]">
                {activePoint.label}
              </span>
              <span className="text-[#22D3EE]">
                {t.charts.income}:{" "}
                {formatCurrency(activePoint.income, language)}
              </span>
              <span className="text-[#6366F1]">
                {t.charts.expenses}:{" "}
                {formatCurrency(activePoint.expense, language)}
              </span>
              <span
                className={
                  activePoint.income - activePoint.expense >= 0
                    ? "text-emerald-400"
                    : "text-rose-400"
                }
              >
                {t.charts.net}:{" "}
                {formatCurrency(
                  activePoint.income - activePoint.expense,
                  language
                )}
              </span>
            </div>
          ) : (
            <span className="text-xs text-[#9CA3AF]/60">
              {language === "pt"
                ? "Passe o cursor sobre um mês para ver os detalhes"
                : "Hover over a month to inspect values"}
            </span>
          )}
        </div>

        {/* Responsive SVG Bar Chart */}
        <div className="mt-2 w-full">
          {!isHydrated || monthlyData.length === 0 ? (
            <div className="flex h-[210px] items-center justify-center rounded-xl border border-dashed border-[rgba(255,255,255,0.08)] text-xs text-[#9CA3AF]">
              {t.charts.noExpenseData}
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label={t.charts.monthlyOverview}
            >
              {/* Horizontal Gridlines & Y Labels */}
              {ticks.map((tick) => {
                const y = padTop + plotHeight * (1 - tick);
                const val = maxMonthlyValue * tick;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      x2={chartWidth - padRight}
                      y1={y}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray={tick === 0 ? undefined : "4 4"}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#9CA3AF] font-mono text-[10px]"
                    >
                      {formatCompactCurrency(val, language)}
                    </text>
                  </g>
                );
              })}

              {/* Grouped Bars */}
              {monthlyData.map((point, index) => {
                const groupWidth = plotWidth / monthlyData.length;
                const centerX = padLeft + groupWidth * index + groupWidth / 2;
                const barWidth = Math.min(24, Math.max(12, groupWidth * 0.24));
                const gap = 4;

                const incomeHeight =
                  (point.income / maxMonthlyValue) * plotHeight;
                const expenseHeight =
                  (point.expense / maxMonthlyValue) * plotHeight;

                const incomeY = padTop + plotHeight - incomeHeight;
                const expenseY = padTop + plotHeight - expenseHeight;
                const isHovered = hoveredMonth === point.monthKey;

                return (
                  <g
                    key={point.monthKey}
                    onMouseEnter={() => setHoveredMonth(point.monthKey)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="cursor-pointer"
                  >
                    {/* Hover highlight column */}
                    <rect
                      x={padLeft + groupWidth * index + 4}
                      y={padTop}
                      width={Math.max(0, groupWidth - 8)}
                      height={plotHeight}
                      rx={8}
                      fill={
                        isHovered
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(255,255,255,0)"
                      }
                    />

                    {/* Income Bar */}
                    <motion.rect
                      initial={{ height: 0, y: padTop + plotHeight }}
                      animate={{ height: incomeHeight, y: incomeY }}
                      transition={{ duration: 0.45, delay: index * 0.06 }}
                      x={centerX - barWidth - gap / 2}
                      width={barWidth}
                      rx={4}
                      fill="#22D3EE"
                      opacity={hoveredMonth && !isHovered ? 0.45 : 0.95}
                    />

                    {/* Expense Bar */}
                    <motion.rect
                      initial={{ height: 0, y: padTop + plotHeight }}
                      animate={{ height: expenseHeight, y: expenseY }}
                      transition={{ duration: 0.45, delay: index * 0.06 + 0.05 }}
                      x={centerX + gap / 2}
                      width={barWidth}
                      rx={4}
                      fill="#6366F1"
                      opacity={hoveredMonth && !isHovered ? 0.45 : 0.95}
                    />

                    {/* Month Label */}
                    <text
                      x={centerX}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className={`font-mono text-[10px] uppercase ${
                        isHovered ? "fill-[#F3F4F6]" : "fill-[#9CA3AF]"
                      }`}
                    >
                      {point.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="flex flex-col justify-between rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#12121A] p-5 sm:p-6 lg:col-span-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <PieChart className="h-4 w-4 text-[#6366F1]" />
                <h2 className="text-base font-semibold text-[#F3F4F6]">
                  {t.charts.categoryBreakdown}
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">
                {t.charts.categorySubtitle}
              </p>
            </div>
            {isHydrated && totalExpenseAmount > 0 && (
              <div className="text-right">
                <span className="block text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                  {t.charts.totalExpenses}
                </span>
                <span className="font-mono text-sm font-semibold text-[#F3F4F6]">
                  {formatCurrency(totalExpenseAmount, language)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-3.5">
            {!isHydrated || categoryBreakdown.length === 0 ? (
              <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[rgba(255,255,255,0.08)] text-xs text-[#9CA3AF]">
                {t.charts.noExpenseData}
              </div>
            ) : (
              categoryBreakdown.map((item, idx) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium text-[#F3F4F6]">
                        {t.categories[item.category]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 font-mono">
                      <span className="text-[#9CA3AF]">
                        {formatCurrency(item.amount, language)}
                      </span>
                      <span className="w-12 text-right font-semibold text-[#F3F4F6]">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A0A0F]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, item.percentage)}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.05 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
