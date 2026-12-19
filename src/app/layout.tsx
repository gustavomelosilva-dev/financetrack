import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { FinanceProvider } from "@/context/FinanceContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FinanceTrack | Controle Financeiro Pessoal",
  description:
    "Aplicação web moderna de controle financeiro pessoal com fluxo mensal, breakdown por categoria, gestão completa de transações e suporte bilíngue (PT/EN).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#0A0A0F] font-sans text-[#F3F4F6] antialiased selection:bg-[#6366F1]/30 selection:text-white">
        <FinanceProvider>{children}</FinanceProvider>
      </body>
    </html>
  );
}
