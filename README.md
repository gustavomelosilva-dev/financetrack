# FinanceTrack

> **PT-BR** | Aplicação web Full Stack de controle financeiro pessoal desenvolvida para compor o portfólio de **Gustavo Melo Silva**.  
> **EN** | Full Stack personal finance management web application built for **Gustavo Melo Silva**'s portfolio.

---

## 🇧🇷 Português

### Visão Geral
O **FinanceTrack** é uma aplicação Full Stack construída com foco em segurança (OWASP Top 10 / ASVS 5.0), precisão financeira e experiência fintech em dark mode nativo. Os dados são persistidos em **PostgreSQL (Neon)** via **Prisma ORM** com isolamento estrito por usuário autenticado.

### Funcionalidades & Segurança
- **Autenticação Própria**: Cadastro e login com hash **Argon2id** (`@node-rs/argon2`), *dummy verify* contra enumeração de usuários e *rate limiting* em memória.
- **Sessões Seguras**: Tokens opacos aleatórios (`crypto.randomBytes`) salvos como hash **SHA-256** no banco e trafegados via cookie `HttpOnly; SameSite=Lax; Secure` (em produção).
- **Resumo Executivo & Gráficos**: 4 cards de métricas em tempo real, gráfico SVG interativo de fluxo mensal (Receitas vs. Despesas) e breakdown por categoria (`Moradia`, `Alimentação`, `Transporte`, `Estudos`, `SaaS/IA`, `Renda`).
- **CRUD Completo Protegido (Anti-IDOR)**: Rotas `/api/transactions/*` validadas com **Zod**, valores em centavos (`Int`), filtragem por `userId` no servidor e trilha de auditoria (`AuditLog`).
- **Bilíngue (`PT | EN`) & Moedas**: Alternância instantânea entre Português (`R$` / BRL) e Inglês (`$` / USD). O `localStorage` armazena apenas a preferência de idioma da interface.

### Stack Utilizada
- **Next.js (App Router)** + **React** + **TypeScript**
- **PostgreSQL (Neon)** + **Prisma ORM**
- **@node-rs/argon2** + **Zod**
- **Tailwind CSS** + **Framer Motion** + **Lucide Icons**
- **Tipografia**: `Inter` + `JetBrains Mono`

### Como Rodar Localmente
1. Copie `.env.example` para `.env` e preencha sua `DATABASE_URL` do PostgreSQL (Neon):
   ```bash
   cp .env.example .env
   ```
2. Instale as dependências, gere o cliente Prisma e sincronize o schema:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
Acesse `http://localhost:3000` no navegador.

---

## 🇺🇸 English

### Overview
**FinanceTrack** is a Full Stack personal finance application built with security-first engineering (OWASP Top 10 / ASVS 5.0), integer-cent financial precision, and a modern dark-mode fintech UI. All financial records are persisted in **PostgreSQL (Neon)** via **Prisma ORM** with strict per-user isolation.

### Features & Security
- **Custom Authentication**: Registration and login powered by **Argon2id** (`@node-rs/argon2`), constant-time *dummy verify* against user enumeration, and in-memory rate limiting.
- **Secure Sessions**: Opaque random tokens (`crypto.randomBytes`) stored as **SHA-256** hashes in PostgreSQL and delivered via `HttpOnly; SameSite=Lax; Secure` (in production) cookies.
- **Executive Summary & Charts**: 4 real-time KPI cards, interactive responsive SVG monthly cash flow chart (Income vs. Expenses), and category breakdown (`Housing`, `Food`, `Transport`, `Education`, `SaaS/AI`, `Income`).
- **Protected Transaction CRUD (Anti-IDOR)**: `/api/transactions/*` endpoints validated with **Zod**, integer-cent storage (`amountCents`), strict server-side `userId` ownership checks, and `AuditLog` tracking.
- **Bilingual (`PT | EN`) & Currencies**: Instant toggle between Portuguese (`R$` / BRL) and English (`$` / USD). `localStorage` is used solely for UI language preference.

### Tech Stack
- **Next.js (App Router)** + **React** + **TypeScript**
- **PostgreSQL (Neon)** + **Prisma ORM**
- **@node-rs/argon2** + **Zod**
- **Tailwind CSS** + **Framer Motion** + **Lucide Icons**
- **Typography**: `Inter` + `JetBrains Mono`

### Running Locally
1. Copy `.env.example` to `.env` and set your PostgreSQL (Neon) `DATABASE_URL`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies, generate the Prisma client, and push the schema:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
Open `http://localhost:3000` in your browser.

---

## Autor / Author
**Gustavo Melo Silva** — Full Stack Developer  
- GitHub: [gustavomelosilva-dev](https://github.com/gustavomelosilva-dev)
- LinkedIn: [gustavomelosilva-dev](https://www.linkedin.com/in/gustavomelosilva-dev/)
- Portfolio: [portifolio-six-kappa-92.vercel.app](https://portifolio-six-kappa-92.vercel.app/)
