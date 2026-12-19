# FinanceTrack

> **PT-BR** | Aplicação web moderna de controle financeiro pessoal desenvolvida para compor o portfólio de **Gustavo Melo Silva**.  
> **EN** | Modern personal finance management web application built for **Gustavo Melo Silva**'s portfolio.

---

## 🇧🇷 Português

### Visão Geral
O **FinanceTrack** é um painel financeiro pessoal construído com foco em clareza visual, performance e experiência de usuário fintech em dark mode nativo. Ele permite acompanhar saldo consolidado, receitas e despesas mensais, taxa de economia, evolução mensal e distribuição de gastos por categoria.

### Funcionalidades
- **Resumo Executivo**: 4 cards de métricas em tempo real (Saldo Atual, Receitas do Mês, Despesas do Mês e Taxa de Economia).
- **Visualização de Dados**:
  - Gráfico SVG interativo e responsivo de fluxo mensal (Receitas vs. Despesas) com tooltip dinâmico.
  - Breakdown visual de despesas por categoria (`Moradia`, `Alimentação`, `Transporte`, `Estudos`, `SaaS/IA`, `Renda`).
- **CRUD Completo de Transações**: Criar, editar e excluir transações com descrição, tipo (`Receita` / `Despesa`), valor, categoria, data e método (`Pix`, `Cartão`, `Débito`, `Transferência`).
- **Filtros Inteligentes**: Busca por descrição e filtros combinados por tipo e categoria.
- **Bilíngue (`PT | EN`) & Moedas**: Alternância instantânea entre Português (`R$` / BRL) e Inglês (`$` / USD).
- **Persistência Segura**: Hidratação segura no cliente (`useEffect` + `localStorage`), 8 transações iniciais de demonstração e botões discretos para restaurar ou limpar os dados.

### Stack Utilizada
- **Next.js (App Router)** + **React** + **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **Lucide Icons**
- **Tipografia**: `Inter` + `JetBrains Mono`

### Como Rodar Localmente
```bash
npm install
npm run dev
```
Acesse `http://localhost:3000` no navegador.

---

## 🇺🇸 English

### Overview
**FinanceTrack** is a personal finance dashboard designed with a modern dark-mode fintech aesthetic, clean data visualization, and responsive layout across desktop, tablet, and mobile devices.

### Features
- **Executive Summary**: 4 real-time KPI cards (Current Balance, Monthly Income, Monthly Expenses, and Savings Rate).
- **Data Visualization**:
  - Responsive interactive SVG monthly cash flow chart (Income vs. Expenses) with hover tooltips.
  - Visual expense breakdown by category (`Housing`, `Food`, `Transport`, `Education`, `SaaS/AI`, `Income`).
- **Full Transaction CRUD**: Create, edit, and delete transactions with description, type (`Income` / `Expense`), amount, category, date, and payment method (`Pix`, `Credit Card`, `Debit`, `Transfer`).
- **Smart Filtering**: Real-time search by description combined with type and category filters.
- **Bilingual (`PT | EN`) & Currencies**: Instant toggle between Portuguese (`R$` / BRL) and English (`$` / USD).
- **SSR-Safe Persistence**: Client-safe hydration (`useEffect` + `localStorage`), 8 realistic seed transactions on first load, and discreet controls to restore or clear demo data.

### Tech Stack
- **Next.js (App Router)** + **React** + **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **Lucide Icons**
- **Typography**: `Inter` + `JetBrains Mono`

### Running Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Autor / Author
**Gustavo Melo Silva** — Full Stack Developer  
- GitHub: [gustavomelosilva-dev](https://github.com/gustavomelosilva-dev)
- LinkedIn: [gustavomelosilva-dev](https://www.linkedin.com/in/gustavomelosilva-dev/)
- Portfolio: [portifolio-six-kappa-92.vercel.app](https://portifolio-six-kappa-92.vercel.app/)
