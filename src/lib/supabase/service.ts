import { createClient } from '@supabase/supabase-js'

export function getSupabaseServiceClient() {
  const url = process.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    'your-service-role-key'

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
