import { useCallback, useEffect, useRef, useState } from 'react'
import { useChat, fetchServerSentEvents } from '@tanstack/ai-react'
import type { ChatClientPersistence, ChatPersistedState } from '@tanstack/ai-react'
import { EventType, type StreamChunk } from '@tanstack/ai/client'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import { MessageSquare, X, Send, Loader2, Pencil, ChevronDown, Copy, Check, RefreshCw } from 'lucide-react'
import { chatbotName, businessName } from '#/config/brand'

const CHAT_STORAGE_KEY = `${businessName.toLowerCase().replace(/\s+/g, '-')}assistant-chat`
const CHAT_THREAD_ID = `${businessName.toLowerCase().replace(/\s+/g, '-')}-assistant`

const chatPersistence: ChatClientPersistence = {
  getItem: (id: string) => {
    if (typeof window === 'undefined') return null
    try {
      const raw = window.localStorage.getItem(`${CHAT_STORAGE_KEY}:${id}`)
      if (!raw) return null
      // Accept legacy UIMessage[] or the current { messages, resume? } record.
      return JSON.parse(raw, (key, value) => {
        if (key === 'createdAt' && typeof value === 'string') {
          return new Date(value)
        }
        return value
      }) as ChatPersistedState | ChatPersistedState['messages']
    } catch {
      return null
    }
  },
  setItem: (id: string, state: ChatPersistedState) => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(`${CHAT_STORAGE_KEY}:${id}`, JSON.stringify(state))
    } catch {
      // Ignore storage errors (e.g. quota exceeded)
    }
  },
  removeItem: (id: string) => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.removeItem(`${CHAT_STORAGE_KEY}:${id}`)
    } catch {
      // Ignore
    }
  },
}

const SUGGESTED_QUESTIONS = [
  'What is a low-doc loan?',
  'Can I refinance without tax returns?',
  'How long does approval take?',
  'What documents do I need?',
]

export function ChatBot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState<Record<string, string[]>>({})
  const [suggestionsLoading, setSuggestionsLoading] = useState<Set<string>>(new Set())

  const requestStartRef = useRef<number | null>(null)
  const firstTokenLoggedRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const isNearBottomRef = useRef(true)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [headerHeight, setHeaderHeight] = useState(() => {
    if (typeof document === 'undefined') return 0
    const header = document.querySelector('header')
    return header?.getBoundingClientRect().height ?? 0
  })
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const { messages, sendMessage, reload, isLoading, error, clear } = useChat({
    threadId: CHAT_THREAD_ID,
    persistence: chatPersistence,
    connection: fetchServerSentEvents('/api/chat'),
    onResponse: () => {
      if (requestStartRef.current != null) {
        console.log(`[chat] client request starting: ${Date.now() - requestStartRef.current}ms`)
      }
    },
    onChunk: (chunk: StreamChunk) => {
      if (
        !firstTokenLoggedRef.current &&
        chunk.type === EventType.TEXT_MESSAGE_CONTENT
      ) {
        firstTokenLoggedRef.current = true
        if (requestStartRef.current != null) {
          console.log(`[chat] client first token: ${Date.now() - requestStartRef.current}ms`)
        }
      }
    },
    onFinish: () => {
      if (requestStartRef.current != null) {
        console.log(`[chat] client total time: ${Date.now() - requestStartRef.current}ms`)
      }
    },
    onError: (err) => {
      console.error('[chat] client error:', err.message)
    },
  })

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    requestStartRef.current = Date.now()
    firstTokenLoggedRef.current = false
    sendMessage(input.trim())
    setInput('')
  }

  const handleNewChat = () => {
    clear()
    setSuggestions({})
    setSuggestionsLoading(new Set())
    setInput('')
  }

  const handleSuggested = (question: string) => {
    if (isLoading) return
    requestStartRef.current = Date.now()
    firstTokenLoggedRef.current = false
    sendMessage(question)
  }

  const handleRetry = () => {
    if (isLoading) return
    requestStartRef.current = Date.now()
    firstTokenLoggedRef.current = false
    reload()
  }

  const handleCopy = (messageId: string, text: string) => {
    void navigator.clipboard.writeText(text)
    setCopiedId(messageId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    isNearBottomRef.current = true
    setShowScrollButton(false)
  }, [])

  useEffect(() => {
    if (isNearBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleScroll = () => {
      const threshold = 80
      const distance =
        container.scrollHeight - container.scrollTop - container.clientHeight
      const nearBottom = distance < threshold

      if (nearBottom !== isNearBottomRef.current) {
        isNearBottomRef.current = nearBottom
        setShowScrollButton(!nearBottom)
      }
    }

    handleScroll()
    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [open])

  useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return

    const update = () => setHeaderHeight(header.getBoundingClientRect().height)
    update()

    const ro = new ResizeObserver(update)
    ro.observe(header)
    window.addEventListener('resize', update)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || lastMessage.role !== 'assistant' || isLoading) return
    if (suggestions[lastMessage.id] || suggestionsLoading.has(lastMessage.id)) return

    const messageId = lastMessage.id
    const controller = new AbortController()

    async function loadSuggestions() {
      setSuggestionsLoading((prev) => new Set(prev).add(messageId))
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages, mode: 'suggestions' }),
          signal: controller.signal,
        })
        const data = (await response.json()) as { suggestedQuestions?: string[] }
        const questions = data.suggestedQuestions?.length
          ? data.suggestedQuestions
          : SUGGESTED_QUESTIONS
        setSuggestions((prev) => ({ ...prev, [messageId]: questions }))
      } catch (error) {
        if (controller.signal.aborted) return
        setSuggestions((prev) => ({ ...prev, [messageId]: SUGGESTED_QUESTIONS }))
      } finally {
        setSuggestionsLoading((prev) => {
          const next = new Set(prev)
          next.delete(messageId)
          return next
        })
      }
    }

    loadSuggestions()
    return () => controller.abort()
  }, [messages, isLoading])

  return (
    <>
      {open && (
        <div
          className="fixed right-0 bottom-0 z-50 flex w-full flex-col overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl sm:w-[28rem] lg:w-[32rem]"
          style={{ top: headerHeight }}
        >
          <div className="bg-zinc-950 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              <span className="font-medium">{chatbotName}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleNewChat}
                title="New chat"
                className="text-zinc-300 hover:text-white"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-zinc-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Hi! I can help you find a low-doc or no-doc loan for
                  self-employed borrowers — no tax returns required. What can I do
                  for you?
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => handleSuggested(question)}
                      disabled={isLoading}
                      className="rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors disabled:opacity-50 text-left"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message) => {
              const isLatestAssistant =
                message.role === 'assistant' &&
                message.id === messages[messages.length - 1]?.id
              const textContent = message.parts
                .filter((part) => part.type === 'text')
                .map((part) => part.content)
                .join('\n\n')

              return (
                <div
                  key={message.id}
                  className={`${
                    message.role === 'user'
                      ? 'flex justify-end'
                      : 'flex flex-col items-start gap-2'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                      message.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {message.parts
                      .filter((part) => part.type === 'text')
                      .map((part, i) =>
                        message.role === 'assistant' ? (
                          <div
                            key={i}
                            className="prose prose-sm prose-zinc dark:prose-invert max-w-none"
                          >
                            <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
                              {part.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <p key={i} className="whitespace-pre-wrap">
                            {part.content}
                          </p>
                        ),
                      )}
                    {message.role === 'assistant' && textContent && (
                      <div className="mt-2 flex items-center justify-end gap-1.5 border-t border-zinc-200 dark:border-zinc-700 pt-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(message.id, textContent)}
                          className="flex items-center gap-1 text-xs text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-300"
                        >
                          {copiedId === message.id ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {isLatestAssistant && (
                    <div className="flex flex-wrap gap-2 max-w-[95%]">
                      {suggestionsLoading.has(message.id) ? (
                        <div className="flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Suggesting...</span>
                        </div>
                      ) : (
                        (suggestions[message.id] ?? SUGGESTED_QUESTIONS).map(
                          (question) => (
                            <button
                              key={question}
                              type="button"
                              onClick={() => handleSuggested(question)}
                              disabled={isLoading}
                              className="rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors disabled:opacity-50 text-left"
                            >
                              {question}
                            </button>
                          ),
                        )
                      )}
                    </div>
                  )}
                </div>
              )
            })}
            {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 rounded-2xl px-4 py-3 text-sm">
                  <span className="flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce"></span>
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">{chatbotName} is typing</span>
                </div>
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300"
              >
                <p className="mb-2">
                  I&apos;m having trouble responding right now. Please try again
                  or send a new message.
                </p>
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 rounded-md bg-red-100 px-2.5 py-1.5 text-xs font-medium hover:bg-red-200 disabled:opacity-50 dark:bg-red-900/40 dark:hover:bg-red-900/60"
                >
                  <RefreshCw className="h-3 w-3" />
                  Try again
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {showScrollButton && (
            <button
              type="button"
              onClick={scrollToBottom}
              aria-label="Scroll to latest message"
              className="absolute bottom-24 right-4 z-10 flex items-center gap-1 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 shadow-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              Latest
              <ChevronDown className="h-3 w-3" />
            </button>
          )}

          <form onSubmit={handleSubmit} className="border-t border-zinc-200 dark:border-zinc-800 p-3 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about low-doc loans..."
              className="flex-1 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-full bg-emerald-600 p-2 text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 rounded-full bg-emerald-600 p-4 text-white shadow-lg hover:bg-emerald-700 transition-colors"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      )}
    </>
  )
}
