# Relatório de Auditoria de Segurança e Conformidade — FinanceTrack

**Data da Auditoria:** 19/12/2026  
**Escopo:** Aplicação web client-side Next.js (App Router), TypeScript, Tailwind CSS, `localStorage`  
**Referências:** OWASP Top 10 (2021), OWASP ASVS 5.0, LGPD (Lei nº 13.709/2018), Marco Civil da Internet (Lei nº 12.965/2014), CDC e Lei de Direitos Autorais (Lei nº 9.610/1998).

---

## Resumo Executivo

O **FinanceTrack** é uma aplicação front-end de portfólio que opera inteiramente no navegador do usuário (`localStorage`), sem backend, banco de dados ou transmissão de dados pessoais para servidores. Foram aplicados controles de endurecimento (*hardening*) nos cabeçalhos HTTP, `.gitignore`, validação/sanitização estrita de dados locais e transparência de privacidade. Nenhum segredo exposto, API insegura (`dangerouslySetInnerHTML`, `eval`, `new Function`) ou menção indevida a terceiros foi encontrado.

---

## 1. Achados Corrigidos

### [ALTA] Ausência de Cabeçalhos HTTP de Segurança e Exposição de `X-Powered-By`
- **Onde:** `next.config.ts`
- **Risco:** Clickjacking, MIME-sniffing, vazamento de tecnologia (`X-Powered-By: Next.js`), ausência de HSTS e ausência de `Content-Security-Policy` (CSP).
- **Correção Aplicada:**
  - Configurado `poweredByHeader: false`.
  - Adicionados cabeçalhos para todas as rotas (`/(.*)`):
    - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
    - `X-Frame-Options: DENY`
    - `Content-Security-Policy` compatível com Next.js App Router, fontes auto-hospedadas (`next/font/google`) e Framer Motion (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`).

### [MÉDIA] Validação Insuficiente na Leitura de `localStorage` e Entradas do Formulário
- **Onde:** `src/context/FinanceContext.tsx`, `src/components/TransactionModal.tsx`
- **Risco:** Dados corrompidos ou adulterados manualmente no `localStorage` (ex.: valores `NaN`, negativos, datas inválidas, categorias inexistentes ou strings gigantescas) poderiam causar falhas de renderização ou comportamento inesperado.
- **Correção Aplicada:**
  - Criado o módulo `src/lib/validation.ts` com *type guards* estritos (`isValidTransaction`, `sanitizeStoredTransactions`), validação de calendário ISO (`isValidIsoDate`), sanitização de caracteres de controle (`sanitizeText`) e limites de tamanho/quantidade (`MAX_DESCRIPTION_LENGTH = 120`, `MAX_AMOUNT_BRL = 1_000_000_000`, `MAX_STORED_TRANSACTIONS = 5000`).
  - `TransactionModal.tsx` e `FinanceContext.tsx` agora sanitizam e validam todas as entradas antes de persistir ou hidratar.

### [BAIXA] Cobertura Explícita de `.gitignore`
- **Onde:** `.gitignore`
- **Risco:** Eventual inclusão acidental de artefatos de build (`dist/`) ou variações de arquivos de ambiente (`.env.local`, `.env*.local`).
- **Correção Aplicada:** Adicionadas regras explícitas para `node_modules/`, `.next/`, `dist/`, `.env`, `.env.local` e `.env*.local`.

### [BAIXA] Transparência de Privacidade e Dados Locais (LGPD / Marco Civil / CDC)
- **Onde:** `src/components/Footer.tsx`, `src/data/translations.ts`
- **Risco:** Usuário final não ser informado claramente de que a aplicação é uma demonstração client-side sem armazenamento em servidor.
- **Correção Aplicada:** Adicionado aviso bilíngue honesto no rodapé informando que todos os dados permanecem exclusivamente no `localStorage` do navegador, sem coleta ou envio para servidores.

---

## 2. Achados Não Corrigidos / Pendentes Antes de Uso Real em Produção

> Os itens abaixo **não se aplicam ao modo demonstração atual** (sem backend e sem coleta de dados), mas são **obrigatórios** caso o projeto evolua para um produto multiusuário com dados reais.

### [CRÍTICA] Ausência de Backend, Autenticação e Isolamento Multiusuário
- **Proteção Faltante:** Autenticação robusta (hash Argon2id, MFA em rotas administrativas, proteção contra força bruta, cookies `HttpOnly; Secure; SameSite=Strict/Lax`) e controle de acesso no servidor (anti-IDOR / menor privilégio).
- **Risco:** No estado atual, os dados ficam em `localStorage` sem autenticação — qualquer pessoa com acesso físico ao navegador ou XSS em domínio compartilhado pode ler/alterar os dados.
- **Motivo de não implementação:** Escopo atual é 100% client-side para portfólio/demonstração.
- **Como resolver:** Implementar API backend (ex.: Route Handlers / NestJS / Supabase / PostgreSQL) com queries parametrizadas, validação de sessão no servidor e verificação de propriedade (`userId === session.userId`) em toda operação CRUD.
- **Pré-requisito:** Provisionamento de banco de dados, provedor de identidade/sessão e variáveis de ambiente seguras no servidor.

### [ALTA] Ausência de Rate Limiting, CORS Restrito e Logging Auditável no Servidor
- **Proteção Faltante:** Rate limiting por IP/usuário, política de CORS restrita a origens confiáveis e logs estruturados sem dados pessoais/financeiros sensíveis.
- **Risco:** Abuso de endpoints, enumeração e indisponibilidade (DoS) quando houver APIs.
- **Motivo de não implementação:** Não existem rotas de API no projeto atual.
- **Como resolver:** Configurar middleware de rate limiting (ex.: Upstash Redis / Vercel WAF), lista explícita de origens permitidas e mascaramento de campos sensíveis em logs.
- **Pré-requisito:** Existência de endpoints backend em produção.

### [ALTA] Adequação Completa à LGPD e Marco Civil (Política de Privacidade, Termos e Direitos do Titular)
- **Proteção Faltante:** Política de Privacidade formal, Termos de Uso, base legal documentada, canal do Encarregado (DPO), registro de consentimento/logs de acesso (Marco Civil art. 15 quando aplicável) e fluxo de exportação/exclusão definitiva em servidor.
- **Risco:** Não conformidade regulatória (sanções ANPD / CDC) caso passe a coletar ou tratar dados pessoais reais de usuários.
- **Motivo de não implementação:** Não há coleta, armazenamento remoto ou tratamento de dados pessoais em servidor atualmente.
- **Como resolver:** Publicar páginas `/privacidade` e `/termos` redigidas para o modelo de negócio real e implementar endpoints de portabilidade e exclusão de conta.
- **Pré-requisito:** Definição jurídica do controlador dos dados e infraestrutura de produção.

### [MÉDIA] Vulnerabilidades Reportadas pelo `npm audit` em Dependência Transitiva do Framework (`postcss`)
- **Proteção Faltante:** Atualização de `next` (`15.5.31`) para `next@16.x` para eliminar avisos em `node_modules/next/node_modules/postcss` (`<= 8.5.22`, 2 vulnerabilidades: 1 moderada, 1 alta ligadas a parsing de CSS/sourceMappingURL em tempo de build).
- **Risco:** Baixo impacto prático no runtime client-side atual, pois o `postcss` é executado apenas no pipeline de build sobre CSS local confiável.
- **Motivo de não implementação:** `npm audit fix --force` realizaria upgrade *breaking* para `next@16.5.3`.
- **Como resolver:** Planejar migração controlada para `next@16.x` quando estiver pronto para validar compatibilidade de todas as dependências.
- **Pré-requisito:** Testes de regressão após atualização de major version do Next.js.

---

## 3. Verificações Realizadas

- **Varredura de Segredos e APIs Inseguras:** `Select-String` em `src/`, `*.ts`, `*.mjs`, `*.json`, `*.md` não encontrou senhas, tokens, chaves de API, `dangerouslySetInnerHTML`, `eval` ou `new Function`.
- **Restrição de Marca / Direitos Autorais:** Zero referências a `KALKIO` ou `MovEdu`. Ícones via `lucide-react` (licença ISC) e fontes via `next/font/google` (`Inter` e `JetBrains Mono`).
- **Build & Typecheck:** Validado com `npm run build` após o endurecimento (ver seção final).
