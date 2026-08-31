import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getSupabaseServerClient } from '#/lib/supabase/server'
import { getSchema, getDocumentBucket } from '#/lib/supabase/schema'

const profileSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  address: z.string().optional(),
  dateOfBirth: z.string().optional(),
  abn: z.string().optional(),
  companyName: z.string().optional(),
  employmentStatus: z.string().optional(),
})

const applicationSchema = z.object({
  id: z.string().uuid().optional(),
  loanType: z.string().min(1, 'Loan type is required'),
  loanAmount: z.string().optional(),
  propertyValue: z.string().optional(),
  propertyAddress: z.string().optional(),
  propertyPurpose: z.string().optional(),
  currentLender: z.string().optional(),
  employmentType: z.string().optional(),
  annualIncome: z.string().optional(),
  notes: z.string().optional(),
})

const documentSchema = z.object({
  name: z.string().min(1, 'Document name is required'),
  storagePath: z.string().min(1, 'Storage path is required'),
  mimeType: z.string().optional(),
  size: z.number().optional(),
})

async function getFlowstateContext(supabase: ReturnType<typeof getSupabaseServerClient>) {
  const [{ data: org }, { data: manager }] = await Promise.all([
    supabase.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_org_id').single(),
    supabase.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
  ])

  return {
    orgId: org?.value ?? null,
    managerId: manager?.value ?? null,
  }
}

export const getProfileFn = createServerFn({ method: 'GET' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .schema(getSchema())
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) return null
  return data
})

export const updateProfileFn = createServerFn({ method: 'POST' })
  .validator(profileSchema)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' } as const

    const { error } = await supabase
      .schema(getSchema())
      .from('profiles')
      .update({
        full_name: data.fullName,
        email: data.email,
        phone: data.phone ?? null,
        address: data.address ?? null,
        date_of_birth: data.dateOfBirth || null,
        abn: data.abn ?? null,
        company_name: data.companyName ?? null,
        employment_status: data.employmentStatus ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (error) return { success: false, error: error.message } as const

    await supabase
      .from('profiles')
      .update({
        full_name: data.fullName,
        email: data.email,
        company_name: data.companyName ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    await supabase
      .from('clients')
      .update({
        name: data.fullName,
        email: data.email,
        phone: data.phone ?? null,
        address: data.address ? { street: data.address } : null,
        company: data.companyName ?? null,
        business_type: data.employmentStatus ?? null,
        user_id: user.id,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('created_by', user.id)

    return { success: true } as const
  })

export const getApplicationFn = createServerFn({ method: 'GET' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .schema(getSchema())
    .from('applications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error || !data) return null
  return data
})

export const saveApplicationFn = createServerFn({ method: 'POST' })
  .validator(applicationSchema)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' } as const

    const { orgId, managerId } = await getFlowstateContext(supabase)

    const payload = {
      user_id: user.id,
      loan_type: data.loanType,
      loan_amount: data.loanAmount ? Number(data.loanAmount) : null,
      property_value: data.propertyValue ? Number(data.propertyValue) : null,
      property_address: data.propertyAddress ?? null,
      property_purpose: data.propertyPurpose ?? null,
      current_lender: data.currentLender ?? null,
      employment_type: data.employmentType ?? null,
      annual_income: data.annualIncome ? Number(data.annualIncome) : null,
      notes: data.notes ?? null,
      updated_at: new Date().toISOString(),
    }

    let applicationId: string

    if (data.id) {
      const { error } = await supabase
        .schema(getSchema())
        .from('applications')
        .update(payload)
        .eq('id', data.id)
        .eq('user_id', user.id)

      if (error) return { success: false, error: error.message } as const
      applicationId = data.id
    } else {
      const { data: inserted, error } = await supabase
        .schema(getSchema())
        .from('applications')
        .insert({ ...payload, status: 'draft' })
        .select('id')
        .single()

      if (error || !inserted?.id) return { success: false, error: error?.message ?? 'Could not save application' } as const
      applicationId = inserted.id
    }

    if (orgId && managerId) {
      const { data: profile } = await supabase
        .schema(getSchema())
        .from('profiles')
        .select('full_name, email, phone, address, company_name, employment_status')
        .eq('id', user.id)
        .single()

      const { data: existingClient } = await supabase
        .from('clients')
        .select('id')
        .eq('created_by', user.id)
        .eq('organization_id', orgId)
        .maybeSingle()

      let clientId = existingClient?.id

      const clientPayload = {
        name: profile?.full_name ?? user.email ?? '',
        email: profile?.email ?? user.email ?? '',
        phone: (profile?.phone as string) ?? null,
        address: (profile?.address as string) ? { street: profile?.address as string } : null,
        company: (profile?.company_name as string) ?? null,
        business_type: (profile?.employment_status as string) ?? null,
        estimated_value: payload.loan_amount,
        notes: data.notes ?? null,
        source: 'website',
        lifecycle_stage: 'lead',
        lead_status: 'new',
        status: 'active',
        priority: 'medium',
        organization_id: orgId,
        assigned_to: managerId,
        created_by: user.id,
        updated_by: user.id,
        user_id: user.id,
        updated_at: new Date().toISOString(),
      }

      if (clientId) {
        const { error: clientUpdateError } = await supabase
          .from('clients')
          .update(clientPayload)
          .eq('id', clientId)
          .eq('created_by', user.id)

        if (clientUpdateError) {
          return { success: false, error: clientUpdateError.message } as const
        }
      } else {
        const { data: client, error: clientError } = await supabase
          .from('clients')
          .insert(clientPayload)
          .select('id')
          .single()

        if (clientError || !client?.id) {
          return { success: false, error: clientError?.message ?? 'Could not create client' } as const
        }
        clientId = client.id
      }

      const { data: existingTodo } = await supabase
        .from('todos')
        .select('id')
        .eq('created_by', user.id)
        .eq('client_id', clientId)
        .maybeSingle()

      const title = `Loan application: ${data.loanType.replace(/_/g, ' ')}`
      const description = [
        data.loanAmount ? `Loan amount: $${data.loanAmount}` : '',
        data.propertyValue ? `Property value: $${data.propertyValue}` : '',
        data.propertyAddress ? `Property: ${data.propertyAddress}` : '',
        data.propertyPurpose ? `Purpose: ${data.propertyPurpose.replace(/_/g, ' ')}` : '',
        data.annualIncome ? `Annual income: $${data.annualIncome}` : '',
        data.notes ? `Notes: ${data.notes}` : '',
      ]
        .filter(Boolean)
        .join(' | ')

      const todoPayload = {
        title,
        description: description || null,
        status: 'todo',
        priority: 'high',
        client_id: clientId,
        created_by: user.id,
        assigned_to: managerId,
        assigned_by: managerId,
        assigned_at: new Date().toISOString(),
        organization_id: null,
        updated_at: new Date().toISOString(),
      }

      let todoId: string | null = existingTodo?.id ?? null

      if (todoId) {
        const { error: todoUpdateError } = await supabase
          .from('todos')
          .update(todoPayload)
          .eq('id', todoId)
          .eq('created_by', user.id)

        if (todoUpdateError) {
          return { success: false, error: todoUpdateError.message } as const
        }
      } else {
        const { data: todo, error: todoError } = await supabase
          .from('todos')
          .insert(todoPayload)
          .select('id')
          .single()

        if (todoError) {
          return { success: false, error: todoError.message } as const
        }
        todoId = todo?.id ?? null
      }

      // create/update opportunity in the pipeline
      const { data: existingOpportunity } = await supabase
        .from('opportunities')
        .select('id')
        .eq('client_id', clientId)
        .eq('organization_id', orgId)
        .maybeSingle()

      const opportunityPayload = {
        client_id: clientId,
        title: `Loan application: ${data.loanType.replace(/_/g, ' ')}`,
        description: description || null,
        value: payload.loan_amount ?? 0,
        currency: 'AUD',
        stage: 'lead',
        probability: 10,
        source: 'website',
        sales_rep_id: managerId,
        organization_id: orgId,
        created_by: user.id,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      }

      let opportunityId: string | null = existingOpportunity?.id ?? null
      if (opportunityId) {
        await supabase
          .from('opportunities')
          .update(opportunityPayload)
          .eq('id', opportunityId)
          .eq('created_by', user.id)
      } else {
        const { data: opportunity } = await supabase
          .from('opportunities')
          .insert(opportunityPayload)
          .select('id')
          .single()
        opportunityId = opportunity?.id ?? null
      }

      // activity feed entry
      if (opportunityId && todoId) {
        await supabase.from('client_activities').insert({
          client_id: clientId,
          type: 'deal',
          title: 'Loan application submitted',
          description,
          outcome: 'positive',
          created_by: user.id,
          assigned_to: managerId,
          related_deal_id: opportunityId,
          related_task_id: todoId,
          metadata: { application_id: applicationId },
        })
      }
    }

    return { success: true, id: applicationId } as const
  })

export const getDocumentsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .schema(getSchema())
    .from('documents')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  if (error || !data) return []
  return data
})

export const saveDocumentFn = createServerFn({ method: 'POST' })
  .validator(documentSchema)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' } as const

    const { error } = await supabase
      .schema(getSchema())
      .from('documents')
      .insert({
        user_id: user.id,
        name: data.name,
        storage_path: data.storagePath,
        mime_type: data.mimeType ?? null,
        size: data.size ?? null,
        status: 'active',
      })

    if (error) return { success: false, error: error.message } as const
    return { success: true } as const
  })

export const deleteDocumentFn = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().uuid(), storagePath: z.string() }))
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' } as const

    const { error: storageError } = await supabase.storage
      .from(getDocumentBucket())
      .remove([data.storagePath])

    if (storageError) return { success: false, error: storageError.message } as const

    const { error } = await supabase
      .schema(getSchema())
      .from('documents')
      .delete()
      .eq('id', data.id)
      .eq('user_id', user.id)

    if (error) return { success: false, error: error.message } as const
    return { success: true } as const
  })

export const getDocumentUploadUrlFn = createServerFn({ method: 'GET' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' } as const

  const timestamp = Date.now()
  const path = `${user.id}/${timestamp}`

  const { data, error } = await supabase.storage
    .from(getDocumentBucket())
    .createSignedUploadUrl(path)

  if (error) return { success: false, error: error.message } as const
  return { success: true, path: data.path, signedUrl: data.signedUrl, token: data.token } as const
})
