import { randomUUID } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { Resend } from 'resend'
import { getSupabaseServerClient } from '#/lib/supabase/server'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { businessName } from '#/config/brand'
import { getSchema } from '#/lib/supabase/schema'

const leadSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required').optional(),
  phone: z.string().optional(),
  service: z.string().optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  conversation_id: z.string().optional(),
  title: z.string().optional(),
})

type LeadInput = z.infer<typeof leadSchema>

type SupabaseClient = ReturnType<typeof getSupabaseServiceClient>

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

async function sendLeadNotificationEmail(data: LeadInput) {
  const apiKey = process.env.RESEND_API_KEY || 're_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  const recipientEmail = process.env.LEAD_NOTIFICATION_EMAIL || 'hello@example.com'
  const fromEmail = process.env.RESEND_FROM_EMAIL || `${businessName} <onboarding@resend.dev>`

  if (!apiKey || apiKey === 're_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
    console.warn('[Lead Notification] RESEND_API_KEY environment variable is not set. Email not dispatched.')
    return { success: false, reason: 'missing_api_key' }
  }

  const resend = new Resend(apiKey)

  const source = data.source ?? 'website'
  const serviceText = data.service ? data.service.replace(/_/g, ' ') : 'Not specified'

  const subject = source === 'voice'
    ? `[${businessName} Call Lead] Callback requested by ${data.name}`
    : `[${businessName} Web Lead] New callback request from ${data.name}`

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; background-color: #f8fafc; margin: 0; padding: 24px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
          .header { background-color: #064e3b; color: #ffffff; padding: 24px; text-align: left; }
          .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
          .header p { margin: 4px 0 0 0; font-size: 13px; opacity: 0.85; }
          .content { padding: 24px; }
          .field-group { margin-bottom: 16px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; }
          .field-group:last-child { border-bottom: none; }
          .label { font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 4px; }
          .value { font-size: 15px; color: #0f172a; font-weight: 500; }
          .message-box { background: #f8fafc; border-left: 4px solid #059669; padding: 12px 16px; margin-top: 8px; border-radius: 0 8px 8px 0; font-size: 14px; color: #334155; line-height: 1.5; white-space: pre-wrap; }
          .footer { background: #f8fafc; padding: 16px 24px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Callback Request</h1>
            <p>Submitted via ${businessName} ${source === 'voice' ? 'Voice Agent' : 'Website'}</p>
          </div>
          <div class="content">
            <div class="field-group">
              <div class="label">Client Name</div>
              <div class="value">${escapeHtml(data.name)}</div>
            </div>
            <div class="field-group">
              <div class="label">Email Address</div>
              <div class="value">${data.email ? `<a href="mailto:${escapeHtml(data.email)}" style="color: #059669; text-decoration: none;">${escapeHtml(data.email)}</a>` : 'Not provided'}</div>
            </div>
            <div class="field-group">
              <div class="label">Phone Number</div>
              <div class="value">${data.phone ? `<a href="tel:${escapeHtml(data.phone)}" style="color: #059669; text-decoration: none;">${escapeHtml(data.phone)}</a>` : 'Not provided'}</div>
            </div>
            <div class="field-group">
              <div class="label">Service Requested</div>
              <div class="value">${escapeHtml(serviceText)}</div>
            </div>
            ${data.message ? `
            <div class="field-group">
              <div class="label">Message / Details</div>
              <div class="message-box">${escapeHtml(data.message)}</div>
            </div>
            ` : ''}
            <div class="field-group">
              <div class="label">Source</div>
              <div class="value">${escapeHtml(source)}</div>
            </div>
          </div>
          <div class="footer">
            ${businessName} Lead Notification &bull; ${new Date().toLocaleString('en-AU', { timeZone: 'Australia/Melbourne' })}
          </div>
        </div>
      </body>
    </html>
  `

  const text = `
New Callback Request - ${businessName}

Name: ${data.name}
Email: ${data.email || 'Not provided'}
Phone: ${data.phone || 'Not provided'}
Service Requested: ${serviceText}
Source: ${source}

${data.message ? `Message:\n${data.message}` : ''}
  `.trim()

  try {
    const response = await resend.emails.send({
      from: fromEmail,
      to: recipientEmail,
      subject,
      html,
      text,
    })

    if (response.error) {
      console.error('[Lead Notification] Resend email failed:', response.error)
      return { success: false, error: response.error }
    }

    console.log(`[Lead Notification] Email notification successfully sent to ${recipientEmail}. ID: ${response.data?.id}`)
    return { success: true, id: response.data?.id }
  } catch (err) {
    console.error('[Lead Notification] Error sending email via Resend:', err)
    return { success: false, error: err }
  }
}

async function getFlowstateContext(supabase: SupabaseClient) {
  const [{ data: org }, { data: manager }] = await Promise.all([
    supabase.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_org_id').single(),
    supabase.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
  ])

  return {
    orgId: org?.value ?? null,
    managerId: manager?.value ?? null,
  }
}

function buildLeadDescription(data: LeadInput, source: string, clientEmail: string) {
  const interestLabel =
    data.service && data.service !== 'voice_message'
      ? `Interest: ${data.service.replace(/_/g, ' ')}`
      : ''

  return [
    `Email: ${clientEmail}`,
    data.phone ? `Phone: ${data.phone}` : '',
    interestLabel,
    data.message ? `Message: ${data.message}` : '',
    `Source: ${source}`,
    data.conversation_id ? `Conversation: ${data.conversation_id}` : '',
  ]
    .filter(Boolean)
    .join(' | ')
}

async function syncLeadToFlowstate(
  supabase: SupabaseClient,
  data: LeadInput,
  orgId: string,
  managerId: string,
  actorId: string,
  clientCreator: string | null,
) {
  const source = data.source ?? 'website'
  const clientEmail = data.email || (data.phone ? `voice-${data.phone.replace(/[^\d]/g, '')}@${getSchema()}.local` : `voice-${randomUUID()}@${getSchema()}.local`)
  const displayTitle =
    data.title ??
    (source === 'voice' ? `New voice lead: ${data.name}` : `New website lead: ${data.name}`)
  const description = buildLeadDescription(data, source, clientEmail)

  // Guardrail 1: Check for existing client by phone or email in this organization
  let existingClientId: string | null = null
  if (data.phone) {
    const { data: existingByPhone } = await supabase
      .from('clients')
      .select('id, name, notes')
      .eq('organization_id', orgId)
      .eq('phone', data.phone)
      .maybeSingle()
    if (existingByPhone) {
      existingClientId = existingByPhone.id
    }
  }

  if (!existingClientId && data.email) {
    const { data: existingByEmail } = await supabase
      .from('clients')
      .select('id, name, notes')
      .eq('organization_id', orgId)
      .eq('email', data.email)
      .maybeSingle()
    if (existingByEmail) {
      existingClientId = existingByEmail.id
    }
  }

  let clientId = existingClientId

  if (existingClientId) {
    // Update existing client instead of creating duplicate
    const updatedName = (!data.name.includes('Inbound Call') && !data.name.includes('Caller')) ? data.name : undefined
    await supabase
      .from('clients')
      .update({
        ...(updatedName ? { name: updatedName } : {}),
        ...(data.email ? { email: data.email } : {}),
        ...(data.phone ? { phone: data.phone } : {}),
        notes: data.message ? `[${new Date().toLocaleDateString('en-AU')}] ${data.message}` : undefined,
        updated_at: new Date().toISOString(),
        updated_by: actorId,
      })
      .eq('id', existingClientId)
  } else {
    // Create new client only if none exists
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .insert({
        name: data.name,
        email: clientEmail,
        phone: data.phone ?? null,
        notes: data.message ?? null,
        source,
        lifecycle_stage: 'lead',
        lead_status: 'new',
        status: 'active',
        priority: 'medium',
        organization_id: orgId,
        assigned_to: managerId,
        created_by: clientCreator,
        updated_by: clientCreator,
        user_id: clientCreator,
        updated_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (clientError) {
      console.error(`[${source}] lead Flowstate client sync failed:`, clientError.message)
      return
    }

    clientId = client?.id
  }

  if (!clientId) return

  // Guardrail 2: Check for existing open todo for this client
  const { data: existingTodo } = await supabase
    .from('todos')
    .select('id, description')
    .eq('client_id', clientId)
    .eq('status', 'todo')
    .maybeSingle()

  if (existingTodo) {
    // Append to existing active todo description
    await supabase
      .from('todos')
      .update({
        description: `${existingTodo.description}\n\n[Update ${new Date().toLocaleDateString('en-AU')}]: ${description}`,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingTodo.id)
  } else {
    // Create new todo if no open task
    await supabase
      .from('todos')
      .insert({
        title: displayTitle,
        description,
        status: 'todo',
        priority: 'high',
        client_id: clientId,
        created_by: actorId,
        assigned_to: managerId,
        assigned_by: managerId,
        assigned_at: new Date().toISOString(),
        organization_id: null,
        updated_at: new Date().toISOString(),
      })
  }

  // Record activity
  await supabase.from('client_activities').insert({
    client_id: clientId,
    type: 'note',
    title: source === 'voice' ? 'Voice interaction logged' : 'Website lead updated',
    description,
    outcome: 'positive',
    created_by: actorId,
    assigned_to: managerId,
    metadata: { source, conversation_id: data.conversation_id },
  })
}

export const submitLeadFn = createServerFn({ method: 'POST' })
  .validator(leadSchema)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    let user = null
    try {
      const { data: userData } = await supabase.auth.getUser()
      user = userData?.user ?? null
    } catch {
      // Unauthenticated visitor
    }

    const source = data.source ?? 'website'

    // 1. Dispatch email notification to the principal
    const emailResult = await sendLeadNotificationEmail(data)

    // 2. Upsert / Deduplicate into leads
    try {
      const serviceClient = getSupabaseServiceClient()
      let existingLeadId: string | null = null

      if (data.phone) {
        const { data: existingLead } = await serviceClient
          .schema(getSchema())
          .from('leads')
          .select('id, name')
          .eq('phone', data.phone)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (existingLead) {
          existingLeadId = existingLead.id
        }
      }

      if (existingLeadId) {
        const updatedName = (!data.name.includes('Inbound Call') && !data.name.includes('Caller')) ? data.name : undefined
        await serviceClient
          .schema(getSchema())
          .from('leads')
          .update({
            ...(updatedName ? { name: updatedName } : {}),
            ...(data.email ? { email: data.email } : {}),
            ...(data.service ? { interest: data.service } : {}),
            ...(data.message ? { message: data.message } : {}),
            conversation_id: data.conversation_id ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingLeadId)
      } else {
        const { error: dbError } = await serviceClient
          .schema(getSchema())
          .from('leads')
          .insert({
            name: data.name,
            email: data.email || null,
            phone: data.phone ?? null,
            interest: data.service ?? null,
            message: data.message ?? null,
            source,
            conversation_id: data.conversation_id ?? null,
            user_id: user?.id ?? null,
          })

        if (dbError) {
          console.error('[Lead Submission] Failed to insert into leads:', dbError.message)
        }
      }
    } catch (dbErr) {
      console.error('[Lead Submission] Database lead error:', dbErr)
    }

    // 3. Sync to Flowstate CRM if service role key is available
    try {
      if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const service = getSupabaseServiceClient()
        const { orgId, managerId } = await getFlowstateContext(service)

        if (orgId && managerId) {
          if (user) {
            await syncLeadToFlowstate(supabase, data, orgId, managerId, user.id, user.id)
          } else {
            await syncLeadToFlowstate(service, data, orgId, managerId, managerId, null)
          }
        }
      }
    } catch (crmErr) {
      console.error('[Lead Submission] Flowstate CRM sync skipped:', crmErr)
    }

    if (!emailResult.success) {
      console.warn('[Lead Submission] Email notification failed, but request processed.')
    }

    return { success: true } as const
  })
