"use client";

import React from "react";
import { ExternalLink, Github, Linkedin } from "lucide-react";
import { useFinance } from "@/context/FinanceContext";

export function Footer() {
  const { t } = useFinance();

  return (
    <footer className="mt-12 border-t border-[rgba(255,255,255,0.08)] bg-[#0A0A0F]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-[#9CA3AF] sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span>{t.footer.builtBy}</span>
          <span className="font-semibold text-[#F3F4F6]">
            Gustavo Melo Silva
          </span>
          <span className="text-[#9CA3AF]/60">·</span>
          <span className="font-mono text-[#22D3EE]">{t.footer.role}</span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com/gustavomelosilva-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F3F4F6]"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href="https://www.linkedin.com/in/gustavomelosilva-dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F3F4F6]"
          >
            <Linkedin className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </a>
          <a
            href="https://portifolio-six-kappa-92.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#22D3EE]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{t.footer.portfolio}</span>
          </a>
        </div>
      </div>
      <div className="border-t border-[rgba(255,255,255,0.04)] bg-[#0A0A0F]/60 px-4 py-2.5 text-center text-[11px] text-[#9CA3AF]/80 sm:px-6 lg:px-8">
        {t.footer.privacyNotice}
      </div>
    </footer>
  );
}
