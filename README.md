# EduFlow Pro

Sistema de retenção e operação de alunos — do checkout ao portal LMS, com detecção automática de churn.

Construído como portfólio comercializável: integrações reais (Stripe, Supabase, Firebase, ClickUp), multi-curso, aulas com vídeo embed, certificado, admin operacional e esteira de testes.

---

## Visão Geral

1. Aluno escolhe um curso no catálogo e paga via Stripe Elements
2. Stripe dispara webhook → API valida assinatura, garante idempotência e orquestra Supabase + Firebase
3. Aluno recebe e-mail de primeiro acesso (Firebase Auth) e entra no portal
4. Portal libera aulas (texto + vídeo), progresso em tempo real e certificado ao 100%
5. Admin suspende/reativa alunos, reenvia convites e acompanha churn/erros
6. Script Python roda diariamente via GitHub Actions e cria tasks no ClickUp para inativos (7+ dias)

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14 (Pages Router) + TypeScript |
| API | Next.js API Routes (Vercel Serverless) |
| Pagamentos | Stripe Elements + Webhooks |
| Banco SQL | Supabase (PostgreSQL) |
| Banco NoSQL + Auth | Firebase Firestore + Firebase Auth |
| Gestão de tasks | ClickUp REST API |
| Alertas de erro | Discord Webhooks |
| Script de retenção | Python 3.11 |
| CI/CD + cron | GitHub Actions |
| Deploy | Vercel |
| E2E | Playwright |

---

## Estrutura do Projeto

```
eduflow/
├── pages/
│   ├── index.tsx                    # Landing + catálogo
│   ├── checkout.tsx                 # Checkout por curso (?course=slug)
│   ├── login.tsx / forgot-password.tsx
│   ├── aguardando.tsx               # Acesso pendente (poll Firestore)
│   ├── portal.tsx                   # Portal do aluno
│   ├── portal/aula/[lessonId].tsx   # Player de aula
│   ├── admin.tsx                    # Dashboard operacional
│   ├── termos.tsx / privacidade.tsx / reembolso.tsx
│   └── api/
│       ├── create-payment-intent.ts # Preço server-side do catálogo
│       ├── webhooks/stripe.ts       # Idempotente + matrícula
│       ├── health.ts
│       └── admin/                   # students, student-action, logs
├── lib/
│   ├── courses.ts                   # Catálogo multi-curso + conteúdo
│   ├── course-content.ts            # Compat do curso principal
│   ├── certificate.ts               # Geração PNG do certificado
│   └── ...
├── firestore.rules                  # Rules versionadas
├── supabase/migrations/
│   ├── 001_initial.sql
│   └── 002_hardening.sql            # Idempotência, unique, RLS
├── scripts/churn_alert.py
├── tests/                           # Jest, Playwright, load, pytest
└── .github/workflows/
```

---

## Setup Local

### Pré-requisitos

- Node.js 20+
- Python 3.11+
- Conta Stripe (test mode)
- Projeto Firebase (Firestore + Auth)
- Projeto Supabase
- Workspace ClickUp
- Webhook Discord (opcional)

### 1. Instalar dependências

```bash
npm install
pip install -r scripts/requirements.txt
npx playwright install chromium
```

### 2. Variáveis de ambiente

```bash
cp .env.local.example .env.local
```

### 3. Migrações Supabase

No SQL Editor, executar nesta ordem:

1. `supabase/migrations/001_initial.sql`
2. `supabase/migrations/002_hardening.sql`

### 4. Firebase Security Rules

Publicar o arquivo `firestore.rules` do repositório (Console → Firestore → Rules), ou copiar o conteúdo.

### 5. Criar o primeiro admin

1. Faça login uma vez como aluno (ou crie o usuário via webhook de pagamento)
2. No Firestore, em `users/{uid}`, defina `role: "admin"` e `access_enabled: true`
3. Acesse `/admin`

### 6. Desenvolvimento

```bash
npm run dev
```

Webhook local:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe

stripe trigger payment_intent.succeeded \
  --override "payment_intent:metadata.customer_name=João Silva" \
  --override "payment_intent:metadata.customer_email=joao@email.com" \
  --override "payment_intent:metadata.course=mentoria-eduflow"
```

---

## Variáveis de Ambiente

```env
# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Firebase (client)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Firebase (admin)
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY=...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# ClickUp
CLICKUP_API_TOKEN=...
CLICKUP_LIST_ID=...

# Discord (opcional)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...

# Portal — comunidade e suporte
NEXT_PUBLIC_DISCORD_INVITE_URL=https://discord.gg/...
NEXT_PUBLIC_SUPPORT_EMAIL=suporte@eduflow.example
NEXT_PUBLIC_SUPPORT_WHATSAPP=5511999999999
```

O script Python aceita `SUPABASE_URL` **ou** `NEXT_PUBLIC_SUPABASE_URL`.

---

## Catálogo de cursos

Definido em `lib/courses.ts` (sem CMS):

| Slug | Nome | Preço |
|------|------|-------|
| `mentoria-eduflow` | Mentoria EduFlow Pro | R$ 497 |
| `produtividade-avancada` | Produtividade Avançada | R$ 297 |

O endpoint `/api/create-payment-intent` **ignora** `amount` do client e usa o preço do catálogo.

---

## Testes

```bash
npm run lint
npm run typecheck
npm test                 # Jest (unit + API)
npm run test:python      # pytest churn
npm run test:e2e         # Playwright (sobe next dev)
npm run build && npm start
npm run test:load        # carga em /api/health (servidor precisa estar up)
```

---

## Deploy

### Vercel

```bash
npx vercel --prod
```

Configure todas as variáveis no painel da Vercel. Aponte o webhook Stripe para `https://<seu-dominio>/api/webhooks/stripe`.

### GitHub Actions

Secrets necessários: `FIREBASE_*`, `CLICKUP_*`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

- **ci.yml** — lint, typecheck, Jest, build, pytest, Playwright
- **churn.yml** — cron diário 9h UTC

---

## Modelo de Dados

### Supabase

- `students`, `enrollments` (unique student+course), `payments`
- `churn_alerts`, `error_logs`
- `processed_stripe_events` — idempotência de webhooks
- RLS habilitado (acesso via service role na API)

### Firestore

- `users/{uid}` — `access_enabled`, `role`, `enrolled_courses`, `supabase_id`, `last_login`
- `courses/{courseId}/progress/{uid}` — `completed_lessons[]`

---

## Segurança

- Preço sempre server-side (catálogo)
- Webhook Stripe com assinatura + deduplicação por `event.id`
- Admin API: Bearer Firebase + `role: admin`
- `.env` / `.env.local` / `.deploy.env` no `.gitignore`
- Firestore rules versionadas em `firestore.rules`
- Service role Supabase nunca no bundle do cliente
