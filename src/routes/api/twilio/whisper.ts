import { createFileRoute } from '@tanstack/react-router'
import { businessName } from '#/config/brand'

export const Route = createFileRoute('/api/twilio/whisper')({
  server: {
    handlers: {
      GET: async ({ request }) => handleWhisper(request),
      POST: async ({ request }) => handleWhisper(request),
    },
  },
})

function handleWhisper(_request: Request) {
  // Plays a brief whisper only to the principal upon answering, then connects immediately
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Russell" language="en-AU">${businessName}.</Say>
</Response>`

  return new Response(twiml, {
    status: 200,
    headers: {
      'Content-Type': 'text/xml',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  })
}
