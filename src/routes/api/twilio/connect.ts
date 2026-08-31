import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/twilio/connect')({
  server: {
    handlers: {
      GET: async ({ request }) => handleConnect(request),
      POST: async ({ request }) => handleConnect(request),
    },
  },
})

async function handleConnect(request: Request) {
  let digits = ''
  try {
    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData()
      digits = (formData.get('Digits') as string) || ''
    } else if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>
      digits = (body.Digits as string) || ''
    } else {
      const url = new URL(request.url)
      digits = url.searchParams.get('Digits') || ''
    }
  } catch (err) {
    console.error('[twilio-connect] error parsing digits:', err)
  }

  // If the principal pressed any key (e.g. 1), bridge the call!
  if (digits && digits.trim() !== '') {
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Russell" language="en-AU">Connecting.</Say>
</Response>`
    return new Response(twiml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    })
  }

  // If no digit was pressed (e.g. carrier voicemail answered), hang up the principal's leg
  // so Twilio immediately triggers the fallback URL to the AI agent.
  const hangupTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Hangup/>
</Response>`
  return new Response(hangupTwiml, {
    status: 200,
    headers: {
      'Content-Type': 'text/xml',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}
