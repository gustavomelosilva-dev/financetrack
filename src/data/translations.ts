import { CategoryId, Language, PaymentMethodId } from "@/types/finance";

export interface TranslationDictionary {
  brand: {
    subtitle: string;
  };
  header: {
    newTransaction: string;
    restoreDemo: string;
    clearAll: string;
    confirmClear: string;
    demoRestored: string;
    logout: string;
  };
  auth: {
    loginTab: string;
    registerTab: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginButton: string;
    registerButton: string;
    loading: string;
    securityNote: string;
  };
  summary: {
    currentBalance: string;
    monthlyIncome: string;
    monthlyExpenses: string;
    savingsRate: string;
    allTime: string;
    currentMonth: string;
    ofIncomeSaved: string;
    negativeRate: string;
  };
  charts: {
    monthlyOverview: string;
    monthlySubtitle: string;
    income: string;
    expenses: string;
    net: string;
    categoryBreakdown: string;
    categorySubtitle: string;
    noExpenseData: string;
    totalExpenses: string;
  };
  transactions: {
    title: string;
    countSuffix: string;
    searchPlaceholder: string;
    allTypes: string;
    incomeOnly: string;
    expenseOnly: string;
    allCategories: string;
    description: string;
    category: string;
    method: string;
    date: string;
    amount: string;
    actions: string;
    edit: string;
    delete: string;
    emptyTitle: string;
    emptySubtitle: string;
    resetFilters: string;
  };
  modal: {
    createTitle: string;
    editTitle: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    typeLabel: string;
    incomeOption: string;
    expenseOption: string;
    amountLabel: string;
    categoryLabel: string;
    methodLabel: string;
    dateLabel: string;
    cancel: string;
    save: string;
    create: string;
    validationError: string;
  };
  categories: Record<CategoryId, string>;
  methods: Record<PaymentMethodId, string>;
  footer: {
    builtBy: string;
    role: string;
    portfolio: string;
    privacyNotice: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  pt: {
    brand: {
      subtitle: "Controle Financeiro Pessoal",
    },
    header: {
      newTransaction: "Nova Transação",
      restoreDemo: "Restaurar Demo",
      clearAll: "Limpar Tudo",
      confirmClear: "Deseja realmente apagar todas as transações?",
      demoRestored: "Dados demo restaurados",
      logout: "Sair",
    },
    auth: {
      loginTab: "Entrar",
      registerTab: "Criar Conta",
      welcomeTitle: "Controle financeiro seguro",
      welcomeSubtitle:
        "Acesse sua conta para gerenciar transações persistidas em PostgreSQL.",
      nameLabel: "Nome completo",
      namePlaceholder: "Gustavo Melo Silva",
      emailLabel: "E-mail",
      emailPlaceholder: "voce@exemplo.com",
      passwordLabel: "Senha",
      passwordPlaceholder: "Mínimo de 8 caracteres",
      loginButton: "Entrar no FinanceTrack",
      registerButton: "Criar conta e iniciar",
      loading: "Autenticando...",
      securityNote:
        "Senhas protegidas com Argon2id e sessões via cookie HttpOnly.",
    },
    summary: {
      currentBalance: "Saldo Atual",
      monthlyIncome: "Receitas do Mês",
      monthlyExpenses: "Despesas do Mês",
      savingsRate: "Taxa de Economia",
      allTime: "Consolidado geral",
      currentMonth: "Competência atual",
      ofIncomeSaved: "da receita poupada",
      negativeRate: "Acima da receita mensal",
    },
    charts: {
      monthlyOverview: "Fluxo Mensal",
      monthlySubtitle: "Comparativo de receitas e despesas",
      income: "Receitas",
      expenses: "Despesas",
      net: "Saldo",
      categoryBreakdown: "Despesas por Categoria",
      categorySubtitle: "Distribuição consolidada de saídas",
      noExpenseData: "Nenhuma despesa registrada ainda.",
      totalExpenses: "Total em saídas",
    },
    transactions: {
      title: "Transações",
      countSuffix: "registros",
      searchPlaceholder: "Buscar por descrição...",
      allTypes: "Todos os tipos",
      incomeOnly: "Receitas",
      expenseOnly: "Despesas",
      allCategories: "Todas categorias",
      description: "Descrição",
      category: "Categoria",
      method: "Método",
      date: "Data",
      amount: "Valor",
      actions: "Ações",
      edit: "Editar",
      delete: "Excluir",
      emptyTitle: "Nenhuma transação encontrada",
      emptySubtitle:
        "Ajuste os filtros aplicados ou adicione uma nova movimentação financeira.",
      resetFilters: "Limpar filtros",
    },
    modal: {
      createTitle: "Nova Transação",
      editTitle: "Editar Transação",
      descriptionLabel: "Descrição",
      descriptionPlaceholder: "Ex.: Assinatura Vercel Pro",
      typeLabel: "Tipo",
      incomeOption: "Receita",
      expenseOption: "Despesa",
      amountLabel: "Valor (R$)",
      categoryLabel: "Categoria",
      methodLabel: "Método de Pagamento",
      dateLabel: "Data",
      cancel: "Cancelar",
      save: "Salvar Alterações",
      create: "Adicionar Transação",
      validationError: "Preencha descrição, data e um valor maior que zero.",
    },
    categories: {
      housing: "Moradia",
      food: "Alimentação",
      transport: "Transporte",
      education: "Estudos",
      saas: "SaaS/IA",
      income: "Renda",
    },
    methods: {
      pix: "Pix",
      card: "Cartão",
      debit: "Débito",
      transfer: "Transferência",
    },
    footer: {
      builtBy: "Desenvolvido por",
      role: "Full Stack Developer",
      portfolio: "Portfólio",
      privacyNotice:
        "Dados financeiros persistidos em PostgreSQL (Neon) por usuário autenticado. O localStorage armazena apenas sua preferência de idioma (PT/EN).",
    },
  },
  en: {
    brand: {
      subtitle: "Personal Finance Tracker",
    },
    header: {
      newTransaction: "New Transaction",
      restoreDemo: "Restore Demo",
      clearAll: "Clear All",
      confirmClear: "Are you sure you want to clear all transactions?",
      demoRestored: "Demo data restored",
      logout: "Sign out",
    },
    auth: {
      loginTab: "Sign In",
      registerTab: "Create Account",
      welcomeTitle: "Secure personal finance",
      welcomeSubtitle:
        "Sign in to manage transactions persisted in PostgreSQL.",
      nameLabel: "Full name",
      namePlaceholder: "Gustavo Melo Silva",
      emailLabel: "Email",
      emailPlaceholder: "you@example.com",
      passwordLabel: "Password",
      passwordPlaceholder: "At least 8 characters",
      loginButton: "Sign In to FinanceTrack",
      registerButton: "Create account & start",
      loading: "Authenticating...",
      securityNote:
        "Passwords hashed with Argon2id and sessions secured via HttpOnly cookies.",
    },
    summary: {
      currentBalance: "Current Balance",
      monthlyIncome: "Monthly Income",
      monthlyExpenses: "Monthly Expenses",
      savingsRate: "Savings Rate",
      allTime: "All-time net balance",
      currentMonth: "Current month",
      ofIncomeSaved: "of monthly income saved",
      negativeRate: "Exceeding monthly income",
    },
    charts: {
      monthlyOverview: "Monthly Cash Flow",
      monthlySubtitle: "Income vs. expenses comparison",
      income: "Income",
      expenses: "Expenses",
      net: "Net",
      categoryBreakdown: "Expenses by Category",
      categorySubtitle: "Consolidated spending distribution",
      noExpenseData: "No expenses recorded yet.",
      totalExpenses: "Total expenses",
    },
    transactions: {
      title: "Transactions",
      countSuffix: "records",
      searchPlaceholder: "Search by description...",
      allTypes: "All types",
      incomeOnly: "Income",
      expenseOnly: "Expenses",
      allCategories: "All categories",
      description: "Description",
      category: "Category",
      method: "Method",
      date: "Date",
      amount: "Amount",
      actions: "Actions",
      edit: "Edit",
      delete: "Delete",
      emptyTitle: "No transactions found",
      emptySubtitle:
        "Try adjusting your filters or create a new financial transaction.",
      resetFilters: "Reset filters",
    },
    modal: {
      createTitle: "New Transaction",
      editTitle: "Edit Transaction",
      descriptionLabel: "Description",
      descriptionPlaceholder: "e.g., Vercel Pro Subscription",
      typeLabel: "Type",
      incomeOption: "Income",
      expenseOption: "Expense",
      amountLabel: "Amount (USD)",
      categoryLabel: "Category",
      methodLabel: "Payment Method",
      dateLabel: "Date",
      cancel: "Cancel",
      save: "Save Changes",
      create: "Add Transaction",
      validationError: "Please provide a description, date, and amount > 0.",
    },
    categories: {
      housing: "Housing",
      food: "Food",
      transport: "Transport",
      education: "Education",
      saas: "SaaS/AI",
      income: "Income",
    },
    methods: {
      pix: "Pix",
      card: "Credit Card",
      debit: "Debit",
      transfer: "Transfer",
    },
    footer: {
      builtBy: "Built by",
      role: "Full Stack Developer",
      portfolio: "Portfolio",
      privacyNotice:
        "Financial data is persisted in PostgreSQL (Neon) per authenticated user. localStorage only stores your UI language preference (PT/EN).",
    },
  },
};
