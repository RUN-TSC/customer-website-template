import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useServerFn } from '@tanstack/react-start'
import {
  ConversationProvider,
  useConversation,
  useConversationControls,
} from '@elevenlabs/react'
import type { Callbacks } from '@elevenlabs/client'
import { lookupClientFn } from '#/server/clients'
import { submitLeadFn } from '#/server/leads'
import { VoiceAgentUI, setVoiceAgentControls, type VoiceMessage } from './VoiceAgent'
import { env } from '../env'
import { principalName } from '#/config/brand'

type MessagePayload = Parameters<NonNullable<Callbacks['onMessage']>>[0]

function AudioVisualizer() {
  const { getInputVolume, getOutputVolume } = useConversationControls()
  const [bars, setBars] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0])

  useEffect(() => {
    const interval = setInterval(() => {
      const input = getInputVolume()
      const output = getOutputVolume()

      setBars((previous) =>
        previous.map((_, index) => {
          const base = index % 2 === 0 ? input : output
          const jitter = 0.7 + Math.random() * 0.6
          return Math.min(1, Math.max(0, base * jitter))
        }),
      )
    }, 80)

    return () => clearInterval(interval)
  }, [getInputVolume, getOutputVolume])

  return (
    <div className="flex h-12 items-end justify-center gap-1">
      {bars.map((height, index) => (
        <div
          key={index}
          className="w-1.5 rounded-full bg-emerald-500 transition-[height] duration-75"
          style={{ height: `${height * 100}%` }}
        />
      ))}
    </div>
  )
}

function VoiceAgentInner() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<VoiceMessage[]>([])
  const [input, setInput] = useState('')
  const feedbackSentRef = useRef(false)
  const conversationIdRef = useRef<string | undefined>(undefined)

  const messageIdRef = useRef(0)

  const submitLead = useServerFn(submitLeadFn)
  const lookupClient = useServerFn(lookupClientFn)

  const handleMessage = useCallback((event: MessagePayload) => {
    const id = event.event_id
      ? `${event.role}-${event.event_id}`
      : `${event.role}-${Date.now()}-${++messageIdRef.current}`

    setMessages((previous) => {
      if (previous.some((message) => message.id === id)) return previous
      return [...previous, { role: event.role, text: event.message, id }]
    })
  }, [])

  const clientTools = useMemo(
    () => ({
      lookup_client: async (params: Record<string, unknown>) => {
        const phone = typeof params.phone === 'string' ? params.phone : undefined
        const email = typeof params.email === 'string' ? params.email : undefined

        if (!phone && !email) {
          return 'I need a phone number or email address to look you up.'
        }

        const result = await lookupClient({ data: { phone, email } })
        return result.found
          ? `I found your record. ${result.summary}`
          : "I don't see an existing record for those details, so I'll treat this as a new enquiry."
      },
      capture_lead: async (params: Record<string, unknown>) => {
        const name = typeof params.name === 'string' ? params.name : ''
        if (!name) return 'I need your name to save your details.'

        const result = await submitLead({
          data: {
            name,
            email: typeof params.email === 'string' ? params.email : undefined,
            phone: typeof params.phone === 'string' ? params.phone : undefined,
            service: typeof params.interest === 'string' ? params.interest : undefined,
            message: typeof params.message === 'string' ? params.message : undefined,
            source: 'voice',
            conversation_id: conversationIdRef.current,
          },
        })

        return result.success
          ? `Your details have been saved. ${principalName} or a member of the team will call you back within one business day.`
          : 'I was unable to save your details. Could you repeat them?'
      },
      take_message: async (params: Record<string, unknown>) => {
        const name = typeof params.name === 'string' ? params.name : ''
        const message = typeof params.message === 'string' ? params.message : ''

        if (!name) return `I need your name so ${principalName} knows who the message is from.`
        if (!message) return `What message would you like me to pass to ${principalName}?`

        const result = await submitLead({
          data: {
            name,
            phone: typeof params.phone === 'string' ? params.phone : undefined,
            message,
            source: 'voice',
            title: `Message for ${principalName} from ${name}`,
            conversation_id: conversationIdRef.current,
          },
        })

        return result.success
          ? `Message taken. I will pass it to ${principalName} and they will get back to you.`
          : 'I was unable to save the message. Could you repeat it?'
      },
    }),
    [submitLead, lookupClient],
  )

  const handleConnect = useCallback((props: { conversationId: string }) => {
    conversationIdRef.current = props.conversationId
  }, [])

  const conversation = useConversation({
    onMessage: handleMessage,
    onConnect: handleConnect,
    onDisconnect: () => {
      const convId = conversationIdRef.current
      if (convId && messages.length > 0) {
        fetch('/api/elevenlabs/post-call', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation_id: convId,
            source: 'Website Voice Widget',
            transcript: messages.map((m) => ({
              role: m.role === 'agent' ? 'agent' : 'user',
              message: m.text,
            })),
          }),
        }).catch((err) => console.error('[VoiceAgent] transcript dispatch failed:', err))
      }
    },
    onError: (message, error) => {
      console.error('[VoiceAgent] Session error:', message, error)
    },
    clientTools,
  })

  useEffect(() => {
    setVoiceAgentControls(
      () => conversation.startSession(),
      () => conversation.endSession(),
      (nextOpen) => setOpen(nextOpen),
    )
    return () => setVoiceAgentControls(null, null, null)
  }, [conversation.startSession, conversation.endSession])

  useEffect(() => {
    if (open) {
      setMessages([])
      setInput('')
      feedbackSentRef.current = false
    }
  }, [open])

  const handleSendText = useCallback(() => {
    const text = input.trim()
    if (!text) return
    conversation.sendUserMessage(text)
    setInput('')
  }, [input, conversation.sendUserMessage])

  const handleToggleMute = useCallback(() => {
    conversation.setMuted(!conversation.isMuted)
  }, [conversation.isMuted, conversation.setMuted])

  const handleEnd = useCallback(() => {
    conversation.endSession()
  }, [conversation.endSession])

  const handleClose = useCallback(() => {
    conversation.endSession()
    setOpen(false)
  }, [conversation.endSession])

  const handleFeedback = useCallback(
    (like: boolean) => {
      if (feedbackSentRef.current) return
      feedbackSentRef.current = true
      conversation.sendFeedback(like)
    },
    [conversation.sendFeedback],
  )

  return (
    <VoiceAgentUI
      open={open}
      status={conversation.status}
      isSpeaking={conversation.isSpeaking}
      isMuted={conversation.isMuted}
      messages={messages}
      input={input}
      setInput={setInput}
      onSendText={handleSendText}
      onToggleMute={handleToggleMute}
      onEnd={handleEnd}
      onClose={handleClose}
      canSendFeedback={conversation.canSendFeedback}
      onFeedback={handleFeedback}
      visualizer={<AudioVisualizer />}
    />
  )
}

export function VoiceAgentClient() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const agentId = env.VITE_ELEVENLABS_AGENT_ID
  if (!agentId) {
    console.warn('[VoiceAgentClient] VITE_ELEVENLABS_AGENT_ID is not set')
    return null
  }

  return (
    <ConversationProvider agentId={agentId}>
      <VoiceAgentInner />
    </ConversationProvider>
  )
}
