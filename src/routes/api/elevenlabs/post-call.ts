import { createFileRoute } from '@tanstack/react-router'
import {
  sendCallTranscriptEmail,
  type CallTranscriptPayload,
  type TranscriptTurn,
} from '#/server/transcripts'

export const Route = createFileRoute('/api/elevenlabs/post-call')({
  server: {
    handlers: {
      GET: async ({ request }) => handlePostCallWebhook(request),
      POST: async ({ request }) => handlePostCallWebhook(request),
    },
  },
})

async function fetchElevenLabsConversation(conversationId: string) {
  const apiKey =
    process.env.ELEVENLABS_API_KEY || 'your-elevenlabs-api-key'
  const res = await fetch(`https://api.elevenlabs.io/v1/convai/conversations/${conversationId}`, {
    headers: { 'xi-api-key': apiKey },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch conversation from ElevenLabs: ${res.statusText}`)
  }

  return (await res.json()) as Record<string, any>
}

async function handlePostCallWebhook(request: Request) {
  try {
    let body: Record<string, any> = {}
    const contentType = request.headers.get('content-type') || ''

    if (contentType.includes('application/json')) {
      try {
        body = (await request.json()) as Record<string, any>
      } catch {
        // fallback
      }
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      try {
        const formData = await request.formData()
        formData.forEach((value, key) => {
          body[key] = value
        })
      } catch {
        // fallback
      }
    }

    const url = new URL(request.url)
    const conversationId =
      body.conversation_id ||
      body.conversationId ||
      url.searchParams.get('conversation_id') ||
      url.searchParams.get('conversationId')

    if (!conversationId && !body.transcript) {
      return new Response(JSON.stringify({ error: 'Missing conversation_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    let conversationData: Record<string, any> = body

    // If payload does not contain full transcript, fetch from ElevenLabs
    if (!body.transcript || !Array.isArray(body.transcript) || body.transcript.length === 0) {
      if (conversationId) {
        try {
          conversationData = await fetchElevenLabsConversation(conversationId)
        } catch (fetchErr) {
          console.error('[post-call] error fetching conversation:', fetchErr)
        }
      }
    }

    const rawTranscript: any[] = conversationData.transcript || []
    const transcript: TranscriptTurn[] = rawTranscript
      .filter((t) => t && t.message)
      .map((t) => ({
        role: t.role === 'agent' ? 'agent' : 'user',
        message: String(t.message),
        time_in_call_secs: typeof t.time_in_call_secs === 'number' ? t.time_in_call_secs : undefined,
      }))

    const metadata = conversationData.metadata || {}
    const analysis = conversationData.analysis || {}
    const dataCollection = analysis.data_collection_results || conversationData.data_collection_results || {}

    const callerName =
      dataCollection.client_name?.value ||
      dataCollection.caller_name?.value ||
      body.caller_name ||
      undefined

    const callerPhone =
      dataCollection.client_phone_number?.value ||
      dataCollection.phone?.value ||
      metadata.caller_id ||
      body.caller_phone ||
      undefined

    const callerEmail =
      dataCollection.client_email?.value ||
      dataCollection.email?.value ||
      body.caller_email ||
      undefined

    const callSummary =
      conversationData.call_summary_title ||
      analysis.transcript_summary ||
      dataCollection.inquiry_summary?.value ||
      body.call_summary ||
      undefined

    const durationSecs =
      typeof conversationData.call_duration_secs === 'number'
        ? conversationData.call_duration_secs
        : typeof metadata.call_duration_secs === 'number'
          ? metadata.call_duration_secs
          : undefined

    const payload: CallTranscriptPayload = {
      conversation_id: conversationId || 'unknown',
      agent_name: conversationData.agent_name || 'Juliet',
      caller_name: callerName,
      caller_phone: callerPhone,
      caller_email: callerEmail,
      duration_secs: durationSecs,
      call_summary: callSummary,
      source: metadata.conversation_initiation_source || 'ElevenLabs Voice',
      transcript,
    }

    const result = await sendCallTranscriptEmail(payload)

    return new Response(JSON.stringify({ success: true, result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('[post-call-api] error:', err)
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }
}
