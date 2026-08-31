# __BUSINESS_NAME__ Website

Mortgage broker website built with TanStack Start, React, and Tailwind CSS. It uses Supabase for auth, data, and storage, OpenRouter for the AI chatbot, Twilio/ElevenLabs for voice calls, and Flowstate CRM for lead management.

## Getting started

1. Copy the example environment file and fill in the real values:

   ```bash
   cp .env.example .env
   ```

2. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

## Build and test

```bash
npm run build
npm run typecheck
npm run test
```

## Environment variables

See `.env.example` for the full list. Key variables:

| Variable | Context | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Build / Client | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build / Client | Supabase publishable key |
| `VITE_APP_TITLE` | Build / Client | Site title (defaults to "__BUSINESS_NAME__") |
| `VITE_BUSINESS_NAME` | Build / Client | Business name shown across the site |
| `VITE_BUSINESS_PHONE` | Build / Client | Public phone number |
| `VITE_BUSINESS_EMAIL` | Build / Client | Public email address |
| `VITE_SUPABASE_SCHEMA` | Build / Client | Supabase schema name (default: `__CUSTOMER_SCHEMA__`) |
| `VITE_STORAGE_BUCKET` | Build / Client | Supabase storage bucket (default: `__CUSTOMER_BUCKET__`) |
| `OPENROUTER_JENAI_API_KEY` | Server | OpenRouter API key for the chatbot |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Supabase service role key (admin ops only) |
| `RESEND_API_KEY` | Server | Resend API key for lead email notifications |

## Database

Apply the migrations in `supabase/migrations/` to the customer Supabase project. The default schema is `__CUSTOMER_SCHEMA__` and the default storage bucket is `__CUSTOMER_BUCKET__`.

Key tables:

- `__CUSTOMER_SCHEMA__.profiles` — client user profiles
- `__CUSTOMER_SCHEMA__.leads` — contact form submissions
- `__CUSTOMER_SCHEMA__.applications` — loan application details
- `__CUSTOMER_SCHEMA__.documents` — uploaded document metadata
- `__CUSTOMER_SCHEMA__.settings` — org/manager IDs for Flowstate CRM sync

## Project structure

```
src/
  components/    Header, Footer, ChatBot, VoiceAgent, questionnaire modals
  routes/        TanStack file-based routes (pages + API routes)
  server/        createServerFn handlers
  lib/supabase/  browser and server Supabase clients
  config/        brand.ts — central customer configuration
  env.ts         environment variable validation
  styles.css     Tailwind + custom theme
supabase/migrations/  SQL migrations
public/          static assets (logo, broker photo)
```

## Documentation

- `AGENTS.md` — agent/AI guidance for working on this codebase
- `docs/VOICE_AGENTS_AND_TELEPHONY.md` — voice/Twilio architecture
- `docs/FLOWSTATE_CRM_INTEGRATION.md` — Flowstate CRM integration
- `TEMPLATE.md` — how to reuse this template for another customer

## Deployment

Production deploys automatically on every push to `main` via the Vercel-GitHub integration, or manually with:

```bash
npx vercel deploy --prod
```
