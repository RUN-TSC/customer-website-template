import { createFileRoute } from '@tanstack/react-router'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { sendSpeedToLeadSms, sendPrincipalLeadAlert } from '#/server/twilio'
import { businessName } from '#/config/brand'
import { getSchema } from '#/lib/supabase/schema'

export const Route = createFileRoute('/api/twilio/voice')({
  server: {
    handlers: {
      GET: async ({ request }) => handleTwilioVoice(request),
      POST: async ({ request }) => handleTwilioVoice(request),
    },
  },
})

async function handleTwilioVoice(request: Request) {
  const url = new URL(request.url)
  const origin = url.origin

  // Configurable forwarding number and timeout (seconds before message bank / fallback)
  const principalNumber = process.env.PRINCIPAL_DIRECT_PHONE_NUMBER || '+61400000000'
  const timeoutSeconds = parseInt(process.env.CALL_FORWARDING_TIMEOUT_SECONDS || '18', 10)

  let from = ''
  let twilioNumber = process.env.TWILIO_PHONE_NUMBER || '+61400000000'
  try {
    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData()
      const to = formData.get('To') as string
      if (to) twilioNumber = to
      from = (formData.get('From') as string) || ''
    } else if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>
      const to = body.To as string
      if (to) twilioNumber = to
      from = (body.From as string) || ''
    } else {
      const to = url.searchParams.get('To')
      if (to) twilioNumber = to
      from = url.searchParams.get('From') || ''
    }
  } catch {
    const to = url.searchParams.get('To')
    if (to) twilioNumber = to
    from = url.searchParams.get('From') || ''
  }

  const cleanFrom = from ? '+' + from.replace(/[^\d]/g, '') : ''
  const cleanPrincipalNumber = '+' + principalNumber.replace(/[^\d]/g, '')

  // If the principal calls the business number from their mobile, bypass forwarding and connect directly to the chief-of-staff AI agent
  if (cleanFrom && cleanFrom === cleanPrincipalNumber) {
    const maximusAgentId =
      process.env.MAXIMUS_AGENT_ID || 'your-maximus-agent-id'
    const xiApiKey =
      process.env.ELEVENLABS_API_KEY ||
      'your-elevenlabs-api-key'

    let streamUrl = `wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${maximusAgentId}`
    try {
      const signedRes = await fetch(
        `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${maximusAgentId}`,
        {
          headers: { 'xi-api-key': xiApiKey },
        },
      )
      if (signedRes.ok) {
        const data = (await signedRes.json()) as { signed_url?: string }
        if (data?.signed_url) {
          streamUrl = data.signed_url.replace(/&/g, '&amp;')
        }
      }
    } catch (err) {
      console.error('[twilio-voice] error getting signed URL for chief-of-staff agent:', err)
    }

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Stream url="${streamUrl}" />
  </Connect>
</Response>`

    return new Response(twiml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    })
  }

  // Record incoming call in the leads table with deduplication
  if (from && cleanFrom !== cleanPrincipalNumber) {
    try {
      const supabase = getSupabaseServiceClient()
      const { data: existingLead } = await supabase
        .schema(getSchema())
        .from('leads')
        .select('id, name, created_at')
        .eq('phone', from)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (existingLead) {
        // Update existing lead record
        await supabase
          .schema(getSchema())
          .from('leads')
          .update({
            message: `Call received at ${new Date().toLocaleTimeString('en-AU', { timeZone: 'Australia/Melbourne' })}`,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingLead.id)
      } else {
        // Insert new lead record
        await supabase.schema(getSchema()).from('leads').insert({
          name: `Inbound Call (${from})`,
          phone: from,
          message: `Incoming call to business number ${twilioNumber}`,
          source: 'phone_call',
        })

        // Speed-to-lead: Send instant auto-acknowledgment SMS to caller on first call
        sendSpeedToLeadSms(from).catch((smsErr) =>
          console.error('[twilio-voice] failed to send speed-to-lead SMS:', smsErr)
        )

        // Alert the principal via SMS with quick reply capability
        sendPrincipalLeadAlert({
          name: `Caller ${from}`,
          phone: from,
          scenario: `Incoming call to ${businessName} (${twilioNumber})`,
          source: 'Voice Call',
        }).catch((alertErr) =>
          console.error('[twilio-voice] failed to send principal alert SMS:', alertErr)
        )
      }
    } catch (err) {
      console.error('[twilio-voice] error saving call lead:', err)
    }
  }

  // Action URL for Twilio to call when the dial finishes / times out
  const fallbackActionUrl = `${origin}/api/twilio/voice-fallback`
  const whisperUrl = `${origin}/api/twilio/whisper`

  // Build TwiML response:
  // 1. Shows the client's real number on the principal's caller ID
  // 2. Plays a 1-second whisper of the business name only to the principal upon answering
  // 3. Diverts to ElevenLabs AI Agent if unanswered after timeoutSeconds
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Dial timeout="${timeoutSeconds}" action="${fallbackActionUrl}">
    <Number url="${whisperUrl}">${principalNumber}</Number>
  </Dial>
</Response>`

  return new Response(twiml, {
    status: 200,
    headers: {
      'Content-Type': 'text/xml',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}
