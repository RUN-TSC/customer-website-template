import { createEnv } from '@t3-oss/env-core'
import { z } from 'zod'

export const env = createEnv({
  /**
   * Client-side variables must have the VITE_ prefix.
   * Server-side secrets (OPENROUTER_JENAI_API_KEY, etc.) are read from process.env
   * inside server functions and are not validated here.
   */
  clientPrefix: 'VITE_',

  client: {
    VITE_SUPABASE_URL: z.string().url(),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),

    // Brand / business identity
    VITE_APP_TITLE: z.string().min(1).default('Your Business'),
    VITE_BUSINESS_NAME: z.string().min(1).default('Your Business'),
    VITE_BUSINESS_TAGLINE: z.string().min(1).default('Service made simple'),

    // Public contact details
    VITE_BUSINESS_PHONE: z.string().min(1).default('+61 400 000 000'),
    VITE_BUSINESS_EMAIL: z.string().min(1).default('hello@example.com'),
    VITE_BUSINESS_ADDRESS: z.string().min(1).default('Your City, Country'),

    // Principal / broker details
    VITE_PRINCIPAL_NAME: z.string().min(1).default('Your Name'),
    VITE_PRINCIPAL_BIO: z.string().min(1).default(
      'Principal broker with extensive experience helping clients find the right lending solution.',
    ),
    VITE_PRINCIPAL_PHOTO_PATH: z.string().min(1).default('/broker-photo.jpg'),

    // Licensing
    VITE_CREDIT_REP_NUMBER: z.string().min(1).default('000000'),
    VITE_ACL_NUMBER: z.string().min(1).default('000000'),
    VITE_AGGREGATOR_NAME: z.string().min(1).default('Your Aggregator'),

    // Assets
    VITE_LOGO_PATH: z.string().min(1).default('/logo.webp'),
    VITE_HERO_BACKGROUND_PATH: z.string().min(1).default('/logo.webp'),

    // Rates
    VITE_INTEREST_RATE_LOW_DOC: z.string().min(1).default('6.23% p.a.'),
    VITE_INTEREST_RATE_PAYG: z.string().min(1).default('6.23% p.a.'),
    VITE_INTEREST_RATE_INVESTOR: z.string().min(1).default('6.53% p.a.'),

    // AI / chatbot
    VITE_CHATBOT_NAME: z.string().min(1).default('Assistant'),
    VITE_ELEVENLABS_AGENT_ID: z.string().min(1).optional(),

    // Supabase schema and storage bucket names
    VITE_SUPABASE_SCHEMA: z.string().min(1).default('customer'),
    VITE_STORAGE_BUCKET: z.string().min(1).default('customer-documents'),
  },

  /**
   * What object holds the environment variables at runtime. This is usually
   * `process.env` or `import.meta.env`.
   */
  runtimeEnv: import.meta.env,

  /**
   * By default, this library will feed the environment variables directly to
   * the Zod validator.
   *
   * This means that if you have an empty string for a value that is supposed
   * to be a number (e.g. `PORT=` in a ".env" file), Zod will incorrectly flag
   * it as a type mismatch violation. Additionally, if you have an empty string
   * for a value that is supposed to be a string with a default value (e.g.
   * `DOMAIN=` in an ".env" file), the default value will never be applied.
   *
   * In order to solve these issues, we recommend that all new projects
   * explicitly specify this option as true.
   */
  emptyStringAsUndefined: true,
})
