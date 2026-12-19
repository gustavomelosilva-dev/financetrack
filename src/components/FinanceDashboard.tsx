"use client";

import React, { useState } from "react";
import { AnalyticsSection } from "@/components/AnalyticsSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionModal } from "@/components/TransactionModal";
import { TransactionSection } from "@/components/TransactionSection";
import { Transaction } from "@/types/finance";

export function FinanceDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const handleOpenNew = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0F] text-[#F3F4F6]">
      <Header onNewTransaction={handleOpenNew} />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <SummaryCards />
        <AnalyticsSection />
        <TransactionSection onEditTransaction={handleOpenEdit} />
      </main>

      <Footer />

      <TransactionModal
        isOpen={isModalOpen}
        editingTransaction={editingTransaction}
        onClose={handleCloseModal}
      />
    </div>
  );
}
