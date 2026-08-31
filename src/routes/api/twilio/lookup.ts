import { createFileRoute } from '@tanstack/react-router'
import {
  findClientByPhoneOrEmail,
  findRecentLead,
  summarizeClient,
  summarizeLead,
} from '#/server/clients'

export const Route = createFileRoute('/api/twilio/lookup')({
  server: {
    handlers: {
      GET: async ({ request }) => handleLookupClient(request),
      POST: async ({ request }) => handleLookupClient(request),
    },
  },
})

async function handleLookupClient(request: Request) {
  try {
    let phone = ''
    let email = ''

    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      try {
        const body = (await request.json()) as Record<string, unknown>
        phone = (body?.phone as string) || ''
        email = (body?.email as string) || ''
      } catch {
        // fallback
      }
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      try {
        const formData = await request.formData()
        phone = (formData.get('phone') as string) || ''
        email = (formData.get('email') as string) || ''
      } catch {
        // fallback
      }
    }

    if (!phone && !email) {
      const url = new URL(request.url)
      phone = url.searchParams.get('phone') || ''
      email = url.searchParams.get('email') || ''
    }

    if (!phone && !email) {
      return new Response(JSON.stringify({ found: false, summary: 'No phone or email provided.' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const client = await findClientByPhoneOrEmail(phone || undefined, email || undefined)
    if (client) {
      return new Response(
        JSON.stringify({
          found: true,
          client_name: client.name,
          summary: summarizeClient(client),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    }

    const lead = await findRecentLead(phone || undefined, email || undefined)
    if (lead) {
      return new Response(
        JSON.stringify({
          found: true,
          client_name: lead.name,
          summary: summarizeLead(lead),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    }

    return new Response(
      JSON.stringify({ found: false, summary: 'No existing client or lead found.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    )
  } catch (err) {
    console.error('[lookup-client-api] error:', err)
    return new Response(
      JSON.stringify({
        found: false,
        summary: 'Error looking up client.',
        error: err instanceof Error ? err.message : String(err),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }
}
