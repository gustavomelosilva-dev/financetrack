"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import { Footer } from "@/components/Footer";

export function AuthView() {
  const { language, setLanguage, t, login, register } = useFinance();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to authenticate"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0F] text-[#F3F4F6]">
      {/* Top Bar */}
      <header className="border-b border-[rgba(255,255,255,0.08)] bg-[#0A0A0F]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-gradient-to-br from-[#6366F1]/25 to-[#22D3EE]/15 shadow-lg shadow-indigo-500/10">
              <Activity className="h-5 w-5 text-[#22D3EE]" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#F3F4F6]">
                Finance<span className="text-[#6366F1]">Track</span>
              </span>
              <p className="text-xs text-[#9CA3AF]">{t.brand.subtitle}</p>
            </div>
          </div>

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
                      layoutId="auth-lang-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-md bg-[#6366F1]/25 ring-1 ring-[#6366F1]/50"
                    />
                  )}
                  <span className="relative z-10">{lang}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Auth Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#12121A] p-6 shadow-2xl sm:p-8"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/15">
              <Lock className="h-5 w-5 text-[#22D3EE]" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#F3F4F6]">
              {t.auth.welcomeTitle}
            </h1>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              {t.auth.welcomeSubtitle}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === "login"
                  ? "bg-[#6366F1] text-white shadow-sm"
                  : "text-[#9CA3AF] hover:text-[#F3F4F6]"
              }`}
            >
              {t.auth.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === "register"
                  ? "bg-[#6366F1] text-white shadow-sm"
                  : "text-[#9CA3AF] hover:text-[#F3F4F6]"
              }`}
            >
              {t.auth.registerTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
                >
                  {t.auth.nameLabel}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.auth.namePlaceholder}
                  className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/50 outline-none transition-colors focus:border-[#6366F1]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
              >
                {t.auth.emailLabel}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/50 outline-none transition-colors focus:border-[#6366F1]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-medium text-[#9CA3AF]"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "register" ? 8 : 1}
                  maxLength={128}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#0A0A0F] py-2.5 pl-3.5 pr-10 text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/50 outline-none transition-colors focus:border-[#6366F1]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#6366F1] py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-[#5558E6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? t.auth.loading
                : mode === "login"
                ? t.auth.loginButton
                : t.auth.registerButton}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[rgba(255,255,255,0.06)] pt-4 text-[11px] text-[#9CA3AF]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>{t.auth.securityNote}</span>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
