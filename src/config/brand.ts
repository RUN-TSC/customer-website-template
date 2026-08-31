/**
 * Central brand configuration.
 *
 * All customer-specific values are read from environment variables so the same
 * codebase can be deployed for different businesses without code changes.
 *
 * For values that cannot be driven at runtime (schema names, storage bucket
 * names, package name), use `scripts/init-template.js` once per customer repo.
 *
 * This module works in both the browser and server by checking `import.meta.env`
 * first, then `process.env`, then falling back to safe defaults.
 */

function getEnv(key: string, defaultValue: string): string {
  const viteEnv = ((import.meta as any).env?.[key]) as string | undefined
  const nodeEnv = (typeof process !== 'undefined' ? process.env[key] : undefined) as string | undefined
  return viteEnv ?? nodeEnv ?? defaultValue
}

export const businessName = getEnv('VITE_BUSINESS_NAME', 'Your Business')
export const businessTagline = getEnv('VITE_BUSINESS_TAGLINE', 'Service made simple')
export const appTitle = getEnv('VITE_APP_TITLE', businessName)

export const businessPhone = getEnv('VITE_BUSINESS_PHONE', '+61 400 000 000')
export const businessEmail = getEnv('VITE_BUSINESS_EMAIL', 'hello@example.com')
export const businessAddress = getEnv('VITE_BUSINESS_ADDRESS', 'Your City, Country')

export const principalName = getEnv('VITE_PRINCIPAL_NAME', 'Your Name')
export const principalBio = getEnv(
  'VITE_PRINCIPAL_BIO',
  'Principal broker with extensive experience helping clients find the right lending solution.',
)
export const principalPhotoPath = getEnv('VITE_PRINCIPAL_PHOTO_PATH', '/broker-photo.jpg')

export const creditRepNumber = getEnv('VITE_CREDIT_REP_NUMBER', '000000')
export const aclNumber = getEnv('VITE_ACL_NUMBER', '000000')
export const aggregatorName = getEnv('VITE_AGGREGATOR_NAME', 'Your Aggregator')

export const logoPath = getEnv('VITE_LOGO_PATH', '/logo.webp')
export const heroBackgroundPath = getEnv('VITE_HERO_BACKGROUND_PATH', '/logo.webp')

export const interestRateLowDoc = getEnv('VITE_INTEREST_RATE_LOW_DOC', '6.23% p.a.')
export const interestRatePayg = getEnv('VITE_INTEREST_RATE_PAYG', '6.23% p.a.')
export const interestRateInvestor = getEnv('VITE_INTEREST_RATE_INVESTOR', '6.53% p.a.')

export const chatbotName = getEnv('VITE_CHATBOT_NAME', 'Assistant')

export const supabaseSchema = getEnv('VITE_SUPABASE_SCHEMA', 'customer')
export const storageBucket = getEnv('VITE_STORAGE_BUCKET', 'customer-documents')

/** Formatted "Name <email>" string for notification emails. */
export const notificationFromName = `${businessName} <onboarding@resend.dev>`
