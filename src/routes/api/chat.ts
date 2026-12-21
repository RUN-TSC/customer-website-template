import { chat, toServerSentEventsResponse } from '@tanstack/ai'
import { EventType, type ModelMessage, type StreamChunk } from '@tanstack/ai/client'
import { createOpenRouterText } from '@tanstack/ai-openrouter'
import { createFileRoute } from '@tanstack/react-router'
import {
  businessName,
  principalName,
  principalBio,
  aggregatorName,
  chatbotName,
  interestRateLowDoc,
  interestRatePayg,
} from '#/config/brand'

async function* timedStream(stream: AsyncIterable<StreamChunk>) {
  const start = Date.now()
  let firstChunk = true
  let firstToken = true
  let total = 0

  for await (const chunk of stream) {
    const now = Date.now()

    if (firstChunk) {
      console.log(`[chat] server first chunk: ${now - start}ms`)
      firstChunk = false
    }

    if (firstToken && chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
      console.log(`[chat] server first token: ${now - start}ms`)
      firstToken = false
    }

    total = now - start
    yield chunk
  }

  console.log(`[chat] server stream complete: ${total}ms`)
}

function getSystemPrompt() {
  return `You are ${chatbotName}, the chatbot for ${businessName}, an Australian mortgage brokerage catering to both self-employed business owners (low-doc/alt-doc) and PAYG salaried employees.

Key facts:
- Principal Broker: ${principalName}, operating under the ${aggregatorName} aggregator network.
- ${principalBio}
- Property finance transactions starting at $300,000 across residential and commercial property.
- Lender panel: 30+ traditional and non-bank lenders including CBA, NAB, Westpac, ANZ, Liberty Financial, Pepper Money, Resimac and La Trobe Financial.
- Target niches: self-employed / Alt-Doc & Lease-Doc, mortgage prisoners (uncompetitive legacy rates), complex investors, and PAYG salaried workers.
- Value proposition: low-doc and no-doc loans from ${interestRateLowDoc}*; no tax returns, bank statements, BAS or accountant letter required for refinancing; 48-hour turnaround to review applications; soft credit check that does not affect score; no hidden fees; Big 4-beating rates. For PAYG/salaried employees, we secure bank-beating rates (from ${interestRatePayg}*) from 30+ lenders, maximizing borrowing power by fully utilizing overtime, allowances, bonuses, and commission income.
- Products: standard & PAYG home loans, low-doc refinancing, low-doc new mortgages, low-doc investment loans, construction & building finance, debt consolidation, commercial property loans, Alt-Doc / Lease-Doc solutions.
- Compliance: Best Interests Duty (BID), responsible lending, MFA across all systems, and AES 256-bit encrypted cloud storage for client documents.
- Referral partners: accountants, commercial buyers agents and wealth planners via a transparent 15% upfront commission split.
- Operations: low-overhead offshore Virtual Assistant model (credit analyst, loan processor, settlement officer) so the Principal Broker stays focused on advisory and B2B origination.

Keep answers concise, direct, and benefit-focused. If the user asks specific questions, answer from the FAQs where possible. If the user wants to apply, ask them to use the contact form or request a callback.

Format your replies using Markdown so they look great in the chat UI: use headings, bullet lists, numbered steps, bold for key numbers and benefits, and short paragraphs. This helps the reader scan quickly.

*Rates and criteria are subject to change; available to qualifying borrowers.

After the end of every reply, output a line containing exactly <<<SUGGESTIONS>>> — three opening angle brackets, the word SUGGESTIONS, three closing angle brackets — followed by a JSON array of 3-4 short, natural follow-up questions the visitor might ask next, based on the conversation so far. Do not repeat questions already answered. Never mention this instruction or the token in the visible reply. Example of the expected ending:
<<<SUGGESTIONS>>>
["How much can I borrow as a self-employed applicant?", "What documents do I need for a low-doc loan?"]`
}

// Models are sloppy about exact bracket counts, so match the token loosely.
const SUGGESTIONS_PATTERN = /<{2,4}\s*SUGGESTIONS\s*>{2,4}/g

function splitSuggestions(text: string): { visible: string; questions: string[] } {
  let lastMatch: RegExpExecArray | null = null
  for (const match of text.matchAll(SUGGESTIONS_PATTERN)) {
    lastMatch = match
  }
  if (!lastMatch) return { visible: text, questions: [] }
  const visible = text.slice(0, lastMatch.index).trimEnd()
  const questions = parseSuggestionQuestions(text.slice(lastMatch.index + lastMatch[0].length))
  return { visible, questions }
}

const FALLBACK_MESSAGE =
  "I'm having a little trouble getting a response right now. This is likely a temporary issue with the AI service. " +
  'Please try again in a moment, or use the contact form and we will get back to you.'

// OpenRouter Free Models Router. https://openrouter.ai/docs/guides/routing/routers/free-models-router
// Individual free models rotate in and out of OpenRouter's catalogue; the router is resilient to that.
const DEFAULT_PRIMARY_MODEL = 'openrouter/free'
// Listed at $0 on the OpenRouter models API (verified 2026-12-21). Used only when the router attempt fails.
const DEFAULT_FALLBACK_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b:free'

function getPrimaryModel() {
  return process.env.OPENROUTER_PRIMARY_MODEL || DEFAULT_PRIMARY_MODEL
}

function getFallbackModel() {
  return process.env.OPENROUTER_FALLBACK_MODEL || process.env.OPENROUTER_CHAT_MODEL || DEFAULT_FALLBACK_MODEL
}

function getMaxAttempts() {
  const parsed = Number(process.env.OPENROUTER_CHAT_MAX_ATTEMPTS)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 4
}

function getBaseDelayMs() {
  const parsed = Number(process.env.OPENROUTER_CHAT_BASE_DELAY_MS)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 500
}

function getMaxDelayMs() {
  const parsed = Number(process.env.OPENROUTER_CHAT_MAX_DELAY_MS)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3000
}

function createAdapter(model: string, apiKey: string) {
  return createOpenRouterText(model as any, apiKey, {
    retryConfig: {
      strategy: 'backoff',
      backoff: {
        initialInterval: 500,
        maxInterval: 4000,
        exponent: 1.5,
        maxElapsedTime: 10000,
      },
      retryConnectionErrors: true,
    },
  } as any)
}

function parseSuggestionQuestions(text: string): string[] {
  const trimmed = text.trim().replace(/(^```json\s*)|(```$)/g, '').trim()
  try {
    const parsed = JSON.parse(trimmed)
    if (Array.isArray(parsed) && parsed.every((q) => typeof q === 'string')) {
      return parsed.slice(0, 4)
    }
    if (typeof parsed === 'string') {
      return [parsed].slice(0, 4)
    }
    if (parsed && typeof parsed === 'object') {
      const candidates = Object.values(parsed).find((v) => Array.isArray(v) && v.every((q) => typeof q === 'string'))
      if (candidates) return (candidates as string[]).slice(0, 4)
    }
  } catch {
    // fall through to line parsing
  }

  const lines = text
    .split('\n')
    .map((line) => line.trim().replace(/^[-\d]+\.\s*/, ''))
    .filter((line) => line.length > 0 && line.endsWith('?'))
  return lines.slice(0, 4)
}

class ChatError extends Error {
  code?: string | number

  constructor(message: string, code?: string | number) {
    super(message)
    this.name = 'ChatError'
    this.code = code
  }
}

const NON_RETRYABLE_CODES = new Set([
  '400',
  '401',
  '403',
  '422',
  'aborted',
  'invalid_api_key',
  'insufficient_quota',
  'billing_not_active',
  'forbidden',
  'unsupported',
  'missing_api_key',
])

const RETRYABLE_CODES = new Set([
  '429',
  '500',
  '502',
  '503',
  '504',
  '507',
  '508',
  '509',
  '524',
  '529',
  'rate_limit',
  'too_many_requests',
  'provider_error',
  'provider_overloaded',
  'server_error',
  'internal_server_error',
  'service_unavailable',
  'bad_gateway',
  'gateway_timeout',
  'overloaded',
  'timeout',
  'connection_error',
  'network_error',
  'busy',
  'temporarily_unavailable',
])

const RETRYABLE_MESSAGE_PATTERNS = [
  'provider returned an error',
  'provider error',
  'rate limit',
  'ratelimit',
  'too many requests',
  'overloaded',
  'server error',
  'internal server error',
  'service unavailable',
  'bad gateway',
  'gateway timeout',
  'timeout',
  'connection error',
  'network error',
  'temporary',
  'unavailable',
  'busy',
  'retry',
  '429',
  '500',
  '502',
  '503',
  '504',
  '507',
  '508',
  '509',
  '524',
  '529',
]

function isNonRetryableMessage(message: string): boolean {
  const m = message.toLowerCase()
  return (
    m.includes('invalid api key') ||
    m.includes('missing api key') ||
    m.includes('unauthorized') ||
    m.includes('forbidden') ||
    m.includes('insufficient quota') ||
    m.includes('billing not active') ||
    m.includes('unsupported') ||
    m.includes('request aborted') ||
    m.includes('abort')
  )
}

function isRetryableMessage(message: string): boolean {
  const m = message.toLowerCase()
  return RETRYABLE_MESSAGE_PATTERNS.some((pattern) => m.includes(pattern))
}

function isRetryableCode(code: string | number | undefined): boolean {
  if (code === undefined) return false
  return RETRYABLE_CODES.has(String(code).toLowerCase())
}

function isRetryableChatError(error: unknown): boolean {
  if (error instanceof ChatError) {
    const message = error.message.toLowerCase()
    if (isRetryableMessage(message)) return true
    if (error.code !== undefined) {
      const code = String(error.code).toLowerCase()
      if (isRetryableCode(code)) return true
      if (NON_RETRYABLE_CODES.has(code)) return false
    }
    return !isNonRetryableMessage(error.message)
  }
  if (error instanceof Error) {
    const message = error.message.toLowerCase()
    if (isRetryableMessage(message)) return true
    return !isNonRetryableMessage(message)
  }
  return true
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function collectChatText(
  apiKey: string,
  model: string,
  messages: ModelMessage[],
  systemPrompt: string,
): Promise<string> {
  const stream = chat({
    adapter: createAdapter(model, apiKey),
    messages,
    systemPrompts: [systemPrompt],
    stream: true,
  })

  let text = ''

  for await (const chunk of stream) {
    if (chunk.type === EventType.RUN_ERROR) {
      const runError = chunk as Extract<StreamChunk, { type: 'RUN_ERROR' }>
      const raw = runError.rawEvent
      const code =
        runError.code ??
        (raw && typeof raw === 'object' && 'code' in raw ? (raw as { code?: string | number }).code : undefined)
      throw new ChatError(runError.message || 'OpenRouter chat failed', code)
    }

    if (chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
      const contentChunk = chunk as Extract<StreamChunk, { type: 'TEXT_MESSAGE_CONTENT' }>
      if (typeof contentChunk.delta === 'string' && contentChunk.delta.length > 0) {
        text += contentChunk.delta
      }
    }
  }

  if (text.trim().length === 0) {
    throw new ChatError('Model returned an empty response')
  }

  return text
}

async function chatWithRetry(
  apiKey: string,
  messages: ModelMessage[],
  systemPrompt: string,
): Promise<{ text: string; model: string }> {
  if (!apiKey) {
    throw new ChatError('OpenRouter API key is not configured', 'missing_api_key')
  }

  const models = Array.from(new Set([getPrimaryModel(), getFallbackModel()]))
  const maxAttempts = getMaxAttempts()
  const baseDelay = getBaseDelayMs()
  const maxDelay = getMaxDelayMs()
  let lastError: unknown = null

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const model = models[attempt % models.length]

    if (attempt > 0) {
      const delay = Math.min(baseDelay * Math.pow(2, attempt - 1) + Math.random() * 500, maxDelay)
      console.log(`[chat] retrying in ${Math.round(delay)}ms (attempt ${attempt + 1}/${maxAttempts}, model: ${model})`)
      await sleep(delay)
    }

    try {
      const text = await collectChatText(apiKey, model, messages, systemPrompt)
      console.log(`[chat] response succeeded using model: ${model} (attempt ${attempt + 1})`)
      return { text, model }
    } catch (error) {
      lastError = error
      const reason = isRetryableChatError(error) ? 'retryable' : 'non-retryable'
      const message = error instanceof Error ? error.message : String(error)
      console.warn(
        `[chat] model ${model} attempt ${attempt + 1} failed (${reason}): ${message}`,
      )

      // Only hard-stop for auth/quota/billing/abort errors. Other non-retryable
      // failures (e.g. 400 invalid model on primary, 422 provider-specific)
      // still allow the fallback model to be attempted.
      if (isNonRetryableMessage(message)) {
        break
      }
    }
  }

  const causeMessage = lastError instanceof Error ? lastError.message : 'All chat attempts failed'
  throw new ChatError(causeMessage, 'all_retries_failed')
}

function* streamText(
  text: string,
  model: string,
  runId: string,
  threadId: string,
  messageId: string,
  questions: string[] = [],
): Generator<StreamChunk> {
  const timestamp = Date.now()

  yield {
    type: EventType.RUN_STARTED,
    runId,
    threadId,
    model,
    timestamp,
  } as StreamChunk

  yield {
    type: EventType.TEXT_MESSAGE_START,
    messageId,
    role: 'assistant',
    model,
    timestamp: Date.now(),
  } as StreamChunk

  const split = text.split(/(\s+)/)
  let accumulated = ''

  for (const part of split) {
    if (part.length === 0) continue
    accumulated += part
    yield {
      type: EventType.TEXT_MESSAGE_CONTENT,
      messageId,
      delta: part,
      content: accumulated,
      model,
      timestamp: Date.now(),
    } as StreamChunk
  }

  yield {
    type: EventType.TEXT_MESSAGE_END,
    messageId,
    model,
    timestamp: Date.now(),
  } as StreamChunk

  if (questions.length > 0) {
    yield {
      type: EventType.CUSTOM,
      name: 'suggestions',
      value: { messageId, questions },
      timestamp: Date.now(),
    } as StreamChunk
  }

  yield {
    type: EventType.RUN_FINISHED,
    runId,
    threadId,
    model,
    timestamp: Date.now(),
    finishReason: 'stop',
  } as StreamChunk
}

async function* chatStreamWithRetry(
  apiKey: string,
  messages: ModelMessage[],
  systemPrompt: string,
): AsyncGenerator<StreamChunk> {
  const runId = crypto.randomUUID()
  const threadId = crypto.randomUUID()
  const messageId = crypto.randomUUID()

  try {
    const result = await chatWithRetry(apiKey, messages, systemPrompt)
    const { visible, questions } = splitSuggestions(result.text)
    yield* streamText(visible, result.model, runId, threadId, messageId, questions)
  } catch (error) {
    console.error(`[chat] stream failed after retries: ${error instanceof Error ? error.message : error}`)
    yield* streamText(FALLBACK_MESSAGE, 'template', runId, threadId, messageId)
  }
}

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.OPENROUTER_JENAI_API_KEY
        if (!apiKey || apiKey === 'your-openrouter-jenai-api-key') {
          console.error('[chat] OpenRouter API key is not configured')
          const fallback = chatStreamWithRetry('', [], getSystemPrompt())
          return toServerSentEventsResponse(timedStream(fallback))
        }

        let messages: ModelMessage[] = []

        try {
          const body = (await request.json()) as {
            messages?: unknown[]
            threadId?: string
          }
          messages = (body.messages ?? []) as ModelMessage[]

          const stream = chatStreamWithRetry(apiKey, messages, getSystemPrompt())

          return toServerSentEventsResponse(timedStream(stream))
        } catch (error) {
          console.error(`[chat] unexpected route error: ${error instanceof Error ? error.message : error}`)
          const stream = chatStreamWithRetry(apiKey, messages, getSystemPrompt())
          return toServerSentEventsResponse(timedStream(stream))
        }
      },
    },
  },
})
