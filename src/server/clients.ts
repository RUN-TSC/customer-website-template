import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { getSchema } from '#/lib/supabase/schema'

const lookupClientSchema = z
  .object({
    phone: z.string().optional(),
    email: z.string().email().optional(),
  })
  .refine((data) => data.phone || data.email, {
    message: 'Phone or email is required',
  })

type ClientRow = {
  name: string | null
  email: string | null
  phone: string | null
  notes: string | null
  lifecycle_stage: string | null
  lead_status: string | null
  status: string | null
  priority: string | null
  updated_at: string | null
}

type LeadRow = {
  name: string | null
  email: string | null
  phone: string | null
  interest: string | null
  message: string | null
  status: string | null
  source: string | null
  updated_at: string | null
}

export async function findClientByPhoneOrEmail(
  phone: string | undefined,
  email: string | undefined,
): Promise<ClientRow | null> {
  const supabase = getSupabaseServiceClient()

  if (phone) {
    const { data } = await supabase
      .from('clients')
      .select(
        'name, email, phone, notes, lifecycle_stage, lead_status, status, priority, updated_at',
      )
      .eq('phone', phone)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<ClientRow>()
    if (data) return data
  }

  if (email) {
    const { data } = await supabase
      .from('clients')
      .select(
        'name, email, phone, notes, lifecycle_stage, lead_status, status, priority, updated_at',
      )
      .eq('email', email)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<ClientRow>()
    if (data) return data
  }

  return null
}

export async function findRecentLead(
  phone: string | undefined,
  email: string | undefined,
): Promise<LeadRow | null> {
  const supabase = getSupabaseServiceClient()

  if (phone) {
    const { data } = await supabase
      .schema(getSchema())
      .from('leads')
      .select('name, email, phone, interest, message, status, source, updated_at')
      .eq('phone', phone)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<LeadRow>()
    if (data) return data
  }

  if (email) {
    const { data } = await supabase
      .schema(getSchema())
      .from('leads')
      .select('name, email, phone, interest, message, status, source, updated_at')
      .eq('email', email)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<LeadRow>()
    if (data) return data
  }

  return null
}

export function summarizeClient(client: ClientRow) {
  const parts = [
    `Existing client: ${client.name ?? 'Unknown'}`,
    client.status ? `Status: ${client.status}` : '',
    client.lifecycle_stage ? `Lifecycle: ${client.lifecycle_stage}` : '',
    client.lead_status ? `Lead status: ${client.lead_status}` : '',
    client.priority ? `Priority: ${client.priority}` : '',
    client.notes ? `Notes: ${client.notes}` : '',
  ].filter(Boolean)

  return parts.join(' | ')
}

export function summarizeLead(lead: LeadRow) {
  const parts = [
    `Previous lead: ${lead.name ?? 'Unknown'}`,
    lead.status ? `Status: ${lead.status}` : '',
    lead.interest ? `Interest: ${lead.interest.replace(/_/g, ' ')}` : '',
    lead.message ? `Last message: ${lead.message}` : '',
  ].filter(Boolean)

  return parts.join(' | ')
}

export const lookupClientFn = createServerFn({ method: 'POST' })
  .validator(lookupClientSchema)
  .handler(async ({ data }) => {
    const client = await findClientByPhoneOrEmail(data.phone, data.email)
    if (client) {
      return { found: true, summary: summarizeClient(client) } as const
    }

    const lead = await findRecentLead(data.phone, data.email)
    if (lead) {
      return { found: true, summary: summarizeLead(lead) } as const
    }

    return { found: false, summary: 'No existing client or lead found.' } as const
  })
