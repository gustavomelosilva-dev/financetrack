# Relatório de Auditoria de Segurança e Conformidade — FinanceTrack (Full Stack)

**Data da Auditoria:** 19/12/2026  
**Escopo:** Aplicação Full Stack Next.js (App Router) + TypeScript + PostgreSQL (Neon) via Prisma ORM + Autenticação Argon2id + Sessões Opacas  
**Referências:** OWASP Top 10 (2021), OWASP ASVS 5.0, LGPD (Lei nº 13.709/2018), Marco Civil da Internet (Lei nº 12.965/2014), CDC e Lei de Direitos Autorais (Lei nº 9.610/1998).

---

## Resumo Executivo

O **FinanceTrack** foi evoluído de uma aplicação client-side para uma arquitetura **Full Stack real** com persistência em **PostgreSQL (Neon)** via **Prisma ORM**, autenticação própria com **Argon2id** (`@node-rs/argon2`), sessões opacas com hash **SHA-256** em cookie `HttpOnly`, validação estrita com **Zod**, proteção **anti-IDOR** por `userId`, *rate limiting* em memória nas rotas de autenticação e trilha de auditoria (`AuditLog`). O armazenamento de dados financeiros em `localStorage` foi removido (mantendo apenas a preferência de idioma da interface).

---

## 1. Controles de Segurança Implementados

### [CRÍTICA -> RESOLVIDO] Autenticação Própria com Argon2id e Proteção Contra Enumeração de Usuários
- **Onde:** `src/lib/auth.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/login/route.ts`
- **Controles:**
  - Senhas armazenadas exclusivamente como hash **Argon2id** (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`).
  - **Dummy verify** executado em tentativas de login com e-mail inexistente (`verifyDummyPassword`), mitigando enumeração de usuários por canal lateral de tempo (*timing attack*).
  - Nenhum retorno diferencia "e-mail inexistente" de "senha incorreta" (`401 Invalid email or password.`).

### [CRÍTICA -> RESOLVIDO] Sessões Opacas Aleatórias + Cookie Seguro
- **Onde:** `src/lib/auth.ts`, `prisma/schema.prisma` (`Session`)
- **Controles:**
  - Tokens opacos de 256 bits (`crypto.randomBytes(32).toString("base64url")`).
  - Apenas o hash **SHA-256** (`tokenHash`) é persistido no banco de dados (comprometimento de leitura do banco não expõe tokens ativos).
  - Cookie `financetrack_session` configurado com `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` em produção (`NODE_ENV === "production"`) e expiração de 7 dias com limpeza automática de sessões expiradas.

### [CRÍTICA -> RESOLVIDO] Isolamento de Dados e Proteção Anti-IDOR
- **Onde:** `src/app/api/transactions/route.ts`, `src/app/api/transactions/[id]/route.ts`, `src/app/api/transactions/demo/route.ts`
- **Controles:**
  - Todas as rotas de transações exigem sessão válida (`getAuthenticatedSession()` -> `401` se ausente/expirada).
  - Consultas `GET`, `PATCH`, `DELETE` e ações de demo filtram estritamente por `userId: auth.user.id` no servidor (nunca confiam em `userId` enviado pelo cliente).
  - Uso exclusivo de **Prisma ORM** com queries parametrizadas (proteção contra SQL Injection) e valores monetários armazenados em centavos (`amountCents: Int`) para precisão financeira.

### [ALTA -> RESOLVIDO] Validação Estrita com Zod, Sanitização e Rate Limiting
- **Onde:** `src/lib/schemas.ts`, `src/lib/validation.ts`, `src/lib/rate-limit.ts`
- **Controles:**
  - Todas as rotas `/api/auth/*` e `/api/transactions/*` validam corpo e query params via `zod` (`safeParse`), rejeitando payloads malformados com HTTP `400`.
  - Sanitização de strings contra caracteres de controle e limites rígidos de tamanho (`120` chars em descrição, `254` em e-mail, `128` em senha).
  - *Rate limiting* em memória nas rotas `/api/auth/login` e `/api/auth/register` (máx. 10 tentativas por janela de 15 minutos, retornando HTTP `429` com header `Retry-After`).

### [ALTA -> RESOLVIDO] Cabeçalhos HTTP de Segurança e Configuração Next.js
- **Onde:** `next.config.ts`
- **Controles:**
  - `poweredByHeader: false` e `serverExternalPackages: ["@node-rs/argon2"]`.
  - Cabeçalhos configurados em `/(.*)`: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Frame-Options: DENY` e `Content-Security-Policy`.

### [MÉDIA -> RESOLVIDO] Trilha de Auditoria (`AuditLog`) e Remoção de Dados Financeiros do `localStorage`
- **Onde:** `src/lib/audit.ts`, `src/context/FinanceContext.tsx`
- **Controles:**
  - Registro de eventos críticos (`AUTH_REGISTER`, `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOGOUT`, `TRANSACTION_CREATE`, `TRANSACTION_UPDATE`, `TRANSACTION_DELETE`, `DEMO_RESTORE`, `DEMO_CLEAR`) sem armazenar senhas, tokens ou dados sensíveis no log.
  - Remoção completa de transações financeiras do `localStorage`; apenas a preferência de idioma (`PT | EN`) permanece no navegador.

### [BAIXA -> RESOLVIDO] `.gitignore`, `.env.example` e Transparência LGPD
- **Onde:** `.gitignore`, `.env.example`, `src/components/Footer.tsx`
- **Controles:**
  - `.gitignore` bloqueia `node_modules/`, `.next/`, `dist/`, `.env`, `.env.local` e `.env*.local`.
  - `.env.example` documenta `DATABASE_URL` sem credenciais reais.
  - Rodapé informa de forma honesta o armazenamento em PostgreSQL (Neon) por usuário autenticado e uso restrito de `localStorage` apenas para preferência de idioma.

---

## 2. Achados Pendentes Antes de Uso Comercial em Produção

### [MÉDIA] Rate Limiter Distribuído (Redis / Upstash) para Ambiente Serverless Multi-Instância
- **Proteção Faltante:** O *rate limiter* atual (`src/lib/rate-limit.ts`) utiliza `Map` em memória do processo.
- **Risco:** Em ambientes serverless (como Vercel), múltiplas instâncias não compartilham memória, reduzindo a eficácia contra força bruta distribuída.
- **Como resolver:** Integrar `@upstash/ratelimit` + Redis quando houver tráfego de produção.

### [MÉDIA] Fluxos Adicionais de Ciclo de Vida de Conta e LGPD
- **Proteção Faltante:** Verificação de e-mail no cadastro, recuperação de senha com token de uso único expirável, páginas dedicadas `/privacidade` e `/termos` e endpoint de exclusão definitiva de conta (`DELETE /api/auth/account`).
- **Risco:** Necessário para atendimento pleno aos direitos do titular (LGPD art. 18) em operação comercial aberta ao público.

### [MÉDIA] Dependência Transitiva do Framework (`postcss` no `next@15.5.31`)
- **Proteção Faltante:** `npm audit` reportou 2 vulnerabilidades (1 moderada, 1 alta) em `node_modules/next/node_modules/postcss` (`<= 8.5.22`), corrigíveis via upgrade *breaking* para `next@16.x`.
- **Risco:** Impacto restrito ao pipeline de build de CSS local.

---

## 3. Verificação Final

- `npx prisma generate`: executado para geração do cliente Prisma tipado.
- `npm run lint`: validado sem erros.
- `npm run build`: validado com compilação de produção e checagem de tipos concluídas com sucesso.
