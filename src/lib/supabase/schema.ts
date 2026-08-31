import { supabaseSchema, storageBucket } from '#/config/brand'

/**
 * Returns the configured Supabase schema name for this deployment.
 * Defaults to `customer` if not configured.
 */
export function getSchema(): string {
  return supabaseSchema
}

/**
 * Returns the configured Supabase Storage bucket name for client documents.
 * Defaults to `customer-documents` if not configured.
 */
export function getDocumentBucket(): string {
  return storageBucket
}
