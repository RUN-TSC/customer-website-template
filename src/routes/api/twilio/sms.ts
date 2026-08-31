import { createFileRoute } from '@tanstack/react-router'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { businessName } from '#/config/brand'
import { getSchema } from '#/lib/supabase/schema'

export const Route = createFileRoute('/api/twilio/sms')({
  server: {
    handlers: {
      GET: async ({ request }) => handleTwilioSms(request),
      POST: async ({ request }) => handleTwilioSms(request),
    },
  },
})

function normalizeAustralianPhone(input: string): string {
  let cleaned = input.replace(/[^\d+]/g, '')
  if (cleaned.startsWith('04') && cleaned.length === 10) {
    cleaned = '+61' + cleaned.slice(1)
  }
  return cleaned
}

async function handleTwilioSms(request: Request) {
  let from = ''
  let to = ''
  let body = ''

  try {
    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData()
      from = (formData.get('From') as string) || ''
      to = (formData.get('To') as string) || ''
      body = (formData.get('Body') as string) || ''
    } else if (contentType.includes('application/json')) {
      const json = (await request.json()) as Record<string, unknown>
      from = (json.From as string) || ''
      to = (json.To as string) || ''
      body = (json.Body as string) || ''
    } else {
      const url = new URL(request.url)
      from = url.searchParams.get('From') || ''
      to = url.searchParams.get('To') || ''
      body = url.searchParams.get('Body') || ''
    }
  } catch (err) {
    console.error('[twilio-sms] error parsing payload:', err)
  }

  from = from.trim()
  body = body.trim()

  const principalNumber = normalizeAustralianPhone(process.env.PRINCIPAL_DIRECT_PHONE_NUMBER || '+61400000000')
  const normalizedFrom = normalizeAustralianPhone(from)

  console.log(`[twilio-sms] Incoming SMS from: ${normalizedFrom}, To: ${to}, Body: ${body}`)

  // CASE 1: The principal is replying from their mobile
  if (normalizedFrom === principalNumber) {
    let recipientPhone = ''
    let replyText = body

    // Check if the principal prefixed a target phone number (e.g., "0412345678 message" or "+61412345678 message")
    const phonePrefixMatch = body.match(/^(\+?61\d{9}|04\d{8}|04\d{2}\s*\d{3}\s*\d{3})\s*[:\-\s]\s*(.*)$/is)

    if (phonePrefixMatch) {
      recipientPhone = normalizeAustralianPhone(phonePrefixMatch[1])
      replyText = phonePrefixMatch[2].trim()
    } else {
      // Find the most recent SMS sender from leads
      try {
        const supabase = getSupabaseServiceClient()
        const { data: latestLead } = await supabase
          .schema(getSchema())
          .from('leads')
          .select('phone')
          .neq('phone', principalNumber)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (latestLead?.phone) {
          recipientPhone = normalizeAustralianPhone(latestLead.phone)
        }
      } catch (dbErr) {
        console.error('[twilio-sms] error fetching recent lead:', dbErr)
      }
    }

    if (!recipientPhone) {
      const errTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message to="${principalNumber}">Could not find recent client. To text a client, start your message with their number, e.g. "0412345678 Hello"</Message>
</Response>`
      return new Response(errTwiml, {
        status: 200,
        headers: { 'Content-Type': 'text/xml' },
      })
    }

    // Deliver reply from Twilio business number to the client
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message to="${recipientPhone}">${replyText}</Message>
</Response>`

    return new Response(twiml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    })
  }

  // CASE 2: Incoming SMS from a Client -> Record in DB & Forward to the Principal's Mobile
  try {
    const supabase = getSupabaseServiceClient()
    await supabase.schema(getSchema()).from('leads').insert({
      name: `SMS Lead (${normalizedFrom})`,
      phone: normalizedFrom,
      message: body,
      source: 'sms',
    })
  } catch (dbErr) {
    console.error('[twilio-sms] error recording incoming SMS lead:', dbErr)
  }

  // Forward SMS to the principal with client identifier
  const forwardTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message to="${principalNumber}">💬 [${businessName} SMS from ${normalizedFrom}]:&#10;${body}</Message>
</Response>`

  return new Response(forwardTwiml, {
    status: 200,
    headers: {
      'Content-Type': 'text/xml',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}
