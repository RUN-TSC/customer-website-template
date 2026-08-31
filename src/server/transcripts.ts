import { Resend } from 'resend'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { businessName } from '#/config/brand'
import { getSchema } from '#/lib/supabase/schema'

export interface TranscriptTurn {
  role: 'user' | 'agent'
  message: string
  time_in_call_secs?: number
}

export interface CallTranscriptPayload {
  conversation_id: string
  agent_name?: string
  caller_name?: string
  caller_phone?: string
  caller_email?: string
  duration_secs?: number
  call_summary?: string
  sentiment?: string
  source?: string
  transcript: TranscriptTurn[]
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return 'Under 1 min'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  if (mins === 0) return `${secs}s`
  return `${mins}m ${secs}s`
}

function formatTime(secs?: number): string {
  if (secs === undefined || secs === null) return ''
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

export async function sendCallTranscriptEmail(payload: CallTranscriptPayload) {
  const apiKey = process.env.RESEND_API_KEY || 're_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  const recipientEmail = process.env.LEAD_NOTIFICATION_EMAIL || 'hello@example.com'
  const fromEmail = process.env.RESEND_FROM_EMAIL || `${businessName} <onboarding@resend.dev>`

  if (!apiKey) {
    console.warn('[Transcript Email] RESEND_API_KEY is not set. Email skipped.')
    return { success: false, reason: 'missing_api_key' }
  }

  // Filter out empty or system-only turns
  const meaningfulTurns = payload.transcript.filter(
    (t) => t.message && t.message.trim().length > 0,
  )

  if (meaningfulTurns.length === 0) {
    console.log('[Transcript Email] No conversation turns to send.')
    return { success: true, skipped: true }
  }

  const callerDisplay = payload.caller_name || payload.caller_phone || 'Prospective Client'
  const callDuration = formatDuration(payload.duration_secs)
  const callSource = payload.source || 'Twilio Voice Call'

  const subject = `[Call Transcript] ${callerDisplay} — ${payload.call_summary || 'AI Voice Call'} (${callDuration})`

  const transcriptRows = meaningfulTurns
    .map((turn) => {
      const isAgent = turn.role === 'agent'
      const roleLabel = isAgent ? 'AI Agent' : (payload.caller_name || 'Caller')
      const timeStamp = formatTime(turn.time_in_call_secs)
      const cleanMessage = turn.message.replace(/\[\w+\]\s*/g, '').trim()

      return `
        <div style="margin-bottom: 14px; padding: 12px 16px; border-radius: 8px; background-color: ${isAgent ? '#f0fdf4' : '#f8fafc'}; border-left: 4px solid ${isAgent ? '#059669' : '#3b82f6'};">
          <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; text-transform: uppercase; color: ${isAgent ? '#047857' : '#1d4ed8'}; margin-bottom: 4px;">
            <span>${escapeHtml(roleLabel)}</span>
            <span style="color: #94a3b8; font-weight: 500;">${timeStamp}</span>
          </div>
          <div style="font-size: 14px; color: #1e293b; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(cleanMessage)}</div>
        </div>
      `
    })
    .join('')

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; background-color: #f1f5f9; margin: 0; padding: 24px; }
          .container { max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
          .header { background: linear-gradient(135deg, #064e3b 0%, #047857 100%); color: #ffffff; padding: 24px; }
          .header h1 { margin: 0; font-size: 20px; font-weight: 700; }
          .header p { margin: 4px 0 0 0; font-size: 13px; opacity: 0.9; }
          .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; padding: 16px 24px; background-color: #f8fafc; border-bottom: 1px solid #e2e8f0; }
          .meta-item { font-size: 13px; }
          .meta-label { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #64748b; }
          .meta-value { font-weight: 600; color: #0f172a; margin-top: 2px; }
          .content { padding: 24px; }
          .summary-card { background-color: #fefce8; border: 1px solid #fef08a; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; }
          .summary-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #854d0e; margin-bottom: 4px; }
          .summary-text { font-size: 14px; color: #713f12; line-height: 1.4; }
          .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 12px; letter-spacing: 0.05em; }
          .footer { background: #f8fafc; padding: 16px 24px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>AI Call Transcript</h1>
            <p>${businessName} voice interaction via AI agent</p>
          </div>

          <div class="meta-grid">
            <div class="meta-item">
              <div class="meta-label">Caller</div>
              <div class="meta-value">${escapeHtml(callerDisplay)}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Phone Number</div>
              <div class="meta-value">${escapeHtml(payload.caller_phone || 'Not recorded')}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Duration</div>
              <div class="meta-value">${callDuration}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Channel</div>
              <div class="meta-value">${escapeHtml(callSource)}</div>
            </div>
          </div>

          <div class="content">
            ${
              payload.call_summary
                ? `
              <div class="summary-card">
                <div class="summary-title">Call Summary</div>
                <div class="summary-text">${escapeHtml(payload.call_summary)}</div>
              </div>
            `
                : ''
            }

            <div class="section-title">Full Conversation Transcript</div>
            ${transcriptRows}
          </div>

          <div class="footer">
            ${businessName} AI System • Conversation ID: ${escapeHtml(payload.conversation_id)}
          </div>
        </div>
      </body>
    </html>
  `

  try {
    const resend = new Resend(apiKey)
    const { data: resendData, error: resendError } = await resend.emails.send({
      from: fromEmail,
      to: [recipientEmail],
      subject,
      html,
    })

    if (resendError) {
      console.error('[Transcript Email] Resend error:', resendError)
      return { success: false, error: resendError }
    }

    console.log('[Transcript Email] Dispatched to', recipientEmail, 'ID:', resendData?.id)

    // Save full transcript text into Supabase leads & Flowstate activity timeline
    try {
      const serviceClient = getSupabaseServiceClient()
      const formattedTranscriptText = meaningfulTurns
        .map((t) => `[${formatTime(t.time_in_call_secs)}] ${t.role === 'agent' ? 'AI Agent' : 'Caller'}: ${t.message}`)
        .join('\n\n')

      // 1. Update leads
      if (payload.caller_phone) {
        await serviceClient
          .schema(getSchema())
          .from('leads')
          .update({
            message: payload.call_summary
              ? `${payload.call_summary}\n\n---\nTranscript:\n${formattedTranscriptText}`
              : formattedTranscriptText,
            conversation_id: payload.conversation_id,
            updated_at: new Date().toISOString(),
          })
          .eq('phone', payload.caller_phone)
      }

      // 2. Sync to Flowstate CRM client_activities timeline
      const [{ data: org }, { data: manager }] = await Promise.all([
        serviceClient.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_org_id').single(),
        serviceClient.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
      ])

      const orgId = org?.value
      const managerId = manager?.value

      if (orgId && managerId) {
        let clientId: string | null = null

        if (payload.caller_phone) {
          const { data: existingClient } = await serviceClient
            .from('clients')
            .select('id')
            .eq('organization_id', orgId)
            .eq('phone', payload.caller_phone)
            .maybeSingle()
          if (existingClient) clientId = existingClient.id
        }

        if (!clientId && payload.caller_email) {
          const { data: existingClient } = await serviceClient
            .from('clients')
            .select('id')
            .eq('organization_id', orgId)
            .eq('email', payload.caller_email)
            .maybeSingle()
          if (existingClient) clientId = existingClient.id
        }

        if (clientId) {
          await serviceClient.from('client_activities').insert({
            client_id: clientId,
            type: 'call',
            title: `AI Call Transcript: ${payload.call_summary || 'AI Voice Call'} (${callDuration})`,
            description: payload.call_summary
              ? `Call Summary:\n${payload.call_summary}\n\nFull Transcript:\n${formattedTranscriptText}`
              : `Full Transcript:\n${formattedTranscriptText}`,
            outcome: 'positive',
            created_by: managerId,
            assigned_to: managerId,
            metadata: {
              conversation_id: payload.conversation_id,
              duration_secs: payload.duration_secs,
              source: callSource,
            },
          })
        }
      }
    } catch (saveErr) {
      console.error('[Transcript Email] CRM activity logging skipped:', saveErr)
    }

    return { success: true, emailId: resendData?.id }
  } catch (err) {
    console.error('[Transcript Email] Error:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}
