import { createFileRoute } from '@tanstack/react-router'
import { submitLeadFn } from '#/server/leads'

export const Route = createFileRoute('/api/twilio/capture')({
  server: {
    handlers: {
      GET: async ({ request }) => handleCaptureLead(request),
      POST: async ({ request }) => handleCaptureLead(request),
    },
  },
})

async function handleCaptureLead(request: Request) {
  try {
    let name = ''
    let phone = ''
    let email = ''
    let interest = ''
    let message = ''

    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      try {
        const body = (await request.json()) as Record<string, unknown>
        name = (body?.name as string) || ''
        phone = (body?.phone as string) || ''
        email = (body?.email as string) || ''
        interest = (body?.interest as string) || ''
        message = (body?.message as string) || ''
      } catch {
        // fallback
      }
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      try {
        const formData = await request.formData()
        name = (formData.get('name') as string) || ''
        phone = (formData.get('phone') as string) || ''
        email = (formData.get('email') as string) || ''
        interest = (formData.get('interest') as string) || ''
        message = (formData.get('message') as string) || ''
      } catch {
        // fallback
      }
    }

    if (!name && !phone && !email) {
      const url = new URL(request.url)
      name = url.searchParams.get('name') || ''
      phone = url.searchParams.get('phone') || ''
      email = url.searchParams.get('email') || ''
      interest = url.searchParams.get('interest') || ''
      message = url.searchParams.get('message') || ''
    }

    if (!name && !phone && !email) {
      return new Response(JSON.stringify({ error: 'Missing contact info' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const result = await submitLeadFn({
      data: {
        name: name || `Caller ${phone}`,
        phone: phone || undefined,
        email: email || undefined,
        service: interest || undefined,
        message: message || undefined,
        source: 'voice',
      },
    })

    return new Response(
      JSON.stringify({
        success: true,
        message: `Lead details for ${name || phone} saved to CRM successfully.`,
        result,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  } catch (err) {
    console.error('[capture-lead-api] error:', err)
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unknown error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }
}
