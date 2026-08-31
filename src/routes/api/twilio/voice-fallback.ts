import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/twilio/voice-fallback')({
  server: {
    handlers: {
      GET: async ({ request }) => handleVoiceFallback(request),
      POST: async ({ request }) => handleVoiceFallback(request),
    },
  },
})

async function handleVoiceFallback(request: Request) {
  let from = ''
  let to = process.env.TWILIO_PHONE_NUMBER || '+61400000000'
  let callSid = ''

  try {
    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData()
      from = (formData.get('From') as string) || ''
      to = (formData.get('To') as string) || to
      callSid = (formData.get('CallSid') as string) || ''
    } else if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>
      from = (body.From as string) || ''
      to = (body.To as string) || to
      callSid = (body.CallSid as string) || ''
    } else {
      const url = new URL(request.url)
      from = url.searchParams.get('From') || ''
      to = url.searchParams.get('To') || to
      callSid = url.searchParams.get('CallSid') || ''
    }
  } catch (err) {
    console.error('[voice-fallback] error parsing payload:', err)
  }

  // If voice-fallback is reached, the principal did not connect (or declined/unanswered),
  // so immediately divert the caller to ElevenLabs Juliet AI Agent.
  if (to && !to.startsWith('+')) {
    to = '+' + to.replace(/[^\d]/g, '')
  }
  if (from && !from.startsWith('+')) {
    from = '+' + from.replace(/[^\d]/g, '')
  }

  // Otherwise (no-answer, busy, failed, canceled, or timeout before message bank),
  // divert the call to ElevenLabs's official Twilio media stream gateway.
  const elevenLabsParams = new URLSearchParams()
  elevenLabsParams.append('From', from || '+61400000000')
  elevenLabsParams.append('To', to)
  elevenLabsParams.append('Called', to)
  elevenLabsParams.append('AccountSid', process.env.TWILIO_API_KEY || 'SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx')
  elevenLabsParams.append('CallSid', callSid || 'CA_live_fallback')

  try {
    const elRes = await fetch('https://api.elevenlabs.io/twilio/inbound_call', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: elevenLabsParams.toString(),
    })

    if (elRes.ok) {
      const elTwiml = await elRes.text()
      return new Response(elTwiml, {
        status: 200,
        headers: {
          'Content-Type': 'text/xml',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      })
    } else {
      console.error('[voice-fallback] ElevenLabs inbound_call error:', elRes.status, await elRes.text())
    }
  } catch (err) {
    console.error('[voice-fallback] fetch error to ElevenLabs:', err)
  }

  // Fallback to static ElevenLabs stream if direct fetch failed
  const agentId =
    process.env.VITE_ELEVENLABS_AGENT_ID ||
    process.env.ELEVENLABS_AGENT_ID ||
    'your-juliet-agent-id'

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Connect>
    <Stream track="inbound_track" url="wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${agentId}" />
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
