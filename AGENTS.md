# __BUSINESS_NAME__ — Agent Source of Truth

## Project overview

Website for __BUSINESS_NAME__, a mortgage broking business. Built with TanStack Start + React + Tailwind CSS, deployed to Vercel, backed by a Supabase project with a dedicated `__CUSTOMER_SCHEMA__` schema. It integrates with Flowstate CRM for lead and task management, OpenRouter for the AI chatbot, and Twilio/ElevenLabs for voice calls.

## Tech stack

- **Framework:** TanStack Start (Vite + React + TanStack Router)
- **Styling:** Tailwind CSS v4, custom CSS in `src/styles.css`
- **Backend:** Supabase (auth, Postgres, Storage, Edge Functions)
- **AI:** OpenRouter via `@tanstack/ai-openrouter`
- **Voice:** Twilio + ElevenLabs Conversational AI
- **CRM:** Flowstate Automate (`public.clients`, `public.todos`, `public.client_activities`)
- **Deployment:** Vercel
- **Node package manager:** npm

## Key files and directories

```
src/
  components/      Header, Footer, ChatBot, VoiceAgent, ThemeToggle, questionnaire modals
  routes/          TanStack file-based routes (page routes + API routes)
  server/          createServerFn handlers (auth, leads, dashboard)
  lib/supabase/    client.ts, server.ts, service.ts, schema.ts helpers
  config/brand.ts  Central customer configuration read from env vars
  env.ts           T3Env-style environment validation
  styles.css       Tailwind + custom theme variables
supabase/migrations/  SQL migrations for the __CUSTOMER_SCHEMA__ schema
public/          Static assets
```

## Important routes

- `/` — homepage (lending options, loan journey, FAQ)
- `/services` — lending services grid
- `/how-it-works` — loan journey
- `/faqs` — FAQ
- `/low-doc-loans` — low-doc/alt-doc explainer
- `/about` — about the business and principal
- `/contact` — contact form
- `/login` and `/signup` — Supabase auth
- `/dashboard` — client portal (profile, application, document upload)
- `/api/chat` — OpenRouter chat endpoint
- `/api/twilio/*` — Twilio voice/SMS webhooks
- `/api/elevenlabs/post-call` — post-call transcript handler
- `/api/mcp` — Flowstate CRM MCP tools for voice agents

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and fill in the real values.

## Build and deploy

```bash
npm run build
npm run typecheck
npm run test
```

Production deploys via Vercel on every push to `main`.

> [!CAUTION]
> Do not merge or push changes to `main` (the live production site) unless the customer explicitly asks to push to live. Keep changes on local dev branches until approved.

## Environment variables

See `.env.example` for the full list. Key variables:

| Variable | Context | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Build / Client | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build / Client | Supabase publishable key |
| `VITE_APP_TITLE` | Build / Client | Site title |
| `VITE_BUSINESS_NAME` | Build / Client | Business name |
| `VITE_BUSINESS_PHONE` | Build / Client | Public phone number |
| `VITE_BUSINESS_EMAIL` | Build / Client | Public email address |
| `VITE_BUSINESS_ADDRESS` | Build / Client | Office address |
| `VITE_PRINCIPAL_NAME` | Build / Client | Principal / broker name |
| `VITE_CREDIT_REP_NUMBER` | Build / Client | Credit rep number |
| `VITE_ACL_NUMBER` | Build / Client | ACL number |
| `VITE_AGGREGATOR_NAME` | Build / Client | Aggregator name |
| `VITE_SUPABASE_SCHEMA` | Build / Client | Supabase schema name |
| `VITE_STORAGE_BUCKET` | Build / Client | Supabase storage bucket |
| `OPENROUTER_JENAI_API_KEY` | Server | OpenRouter API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Supabase service role key |
| `RESEND_API_KEY` / `LEAD_NOTIFICATION_EMAIL` / `RESEND_FROM_EMAIL` | Server | Lead notification email |
| `TWILIO_*` / `PRINCIPAL_DIRECT_PHONE_NUMBER` / `CALL_FORWARDING_TIMEOUT_SECONDS` | Server | Twilio telephony config |
| `ELEVENLABS_API_KEY` / `MAXIMUS_AGENT_ID` | Server | ElevenLabs voice agent IDs |

## Database

The `__CUSTOMER_SCHEMA__` schema is isolated in the customer's Supabase project and shares `auth.users` with Flowstate.

Key tables:
- `__CUSTOMER_SCHEMA__.profiles` — one row per `auth.users`
- `__CUSTOMER_SCHEMA__.leads` — contact form submissions
- `__CUSTOMER_SCHEMA__.applications` — loan application details
- `__CUSTOMER_SCHEMA__.documents` — uploaded document metadata
- `__CUSTOMER_SCHEMA__.settings` — shared constants (`flowstate_org_id`, `flowstate_manager_id`)

Storage bucket:
- `__CUSTOMER_BUCKET__` — private bucket for client uploads

## Code patterns

### Routes
- File-based routing in `src/routes/`.
- Layout and global UI in `src/routes/__root.tsx`.
- API routes use `server.handlers` inside `createFileRoute`.

### Server functions
- Use `createServerFn` from `@tanstack/react-start`.
- Validate with `zod`.
- Use `getSupabaseServerClient()` for user-scoped DB access.
- Use `getSupabaseServiceClient()` for admin/service-role ops.
- Use `getSchema()` / `getDocumentBucket()` from `#/lib/supabase/schema` instead of hardcoded schema/bucket names.

### Styling
- Tailwind classes are used.
- Custom theme vars: `--sea-ink`, `--lagoon`, `--sea-ink-soft`, etc.
- Reusable shell classes: `island-shell`, `island-kicker`, `display-title`, `page-wrap`, `feature-card`, `nav-link`.

### Brand config
- All customer-specific public values live in `src/config/brand.ts` and are driven by `VITE_*` environment variables.
- Do not hardcode business names, contact details, or licensing info in components; import from `#/config/brand`.

## Common tasks

| Task | Command |
| --- | --- |
| Start dev server | `npm run dev` |
| Build production | `npm run build` |
| Run tests | `npm run test` |
| Type check | `npm run typecheck` |
| Generate route tree | `npm run generate-routes` |
| Deploy production manually | `npx vercel deploy --prod` |

## Security notes

- Never commit `.env` or the Supabase service role key.
- Storage RLS restricts `__CUSTOMER_BUCKET__` objects to the `auth.uid()` folder.
- `__CUSTOMER_SCHEMA__` tables have RLS policies for user and admin access.
