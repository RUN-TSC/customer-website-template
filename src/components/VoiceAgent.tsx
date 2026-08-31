import { type ReactNode } from 'react'
import { Mic, MicOff, PhoneOff, Send, X } from 'lucide-react'
import { chatbotName } from '#/config/brand'

type StartFn = () => void
type EndFn = () => void
type SetOpenFn = (open: boolean) => void

const controlsRef = {
  start: null as StartFn | null,
  end: null as EndFn | null,
  setOpen: null as SetOpenFn | null,
}

let pendingStart = false

export function setVoiceAgentControls(
  start: StartFn | null,
  end: EndFn | null,
  setOpen: SetOpenFn | null,
) {
  controlsRef.start = start
  controlsRef.end = end
  controlsRef.setOpen = setOpen

  if (pendingStart && start && setOpen) {
    pendingStart = false
    setOpen(true)
    start()
  }
}

export function openVoiceAgent() {
  if (!controlsRef.start || !controlsRef.setOpen) {
    pendingStart = true
    console.warn('[VoiceAgent] Voice agent not initialized yet. Is VITE_ELEVENLABS_AGENT_ID set? The call will start once the SDK is loaded.')
    return
  }
  controlsRef.setOpen(true)
  controlsRef.start()
}

export function endVoiceAgent() {
  controlsRef.end?.()
}

export type VoiceMessage = {
  role: 'user' | 'agent'
  text: string
  id: string
}

export function VoiceAgentUI({
  open,
  status,
  isSpeaking,
  isMuted,
  messages,
  input,
  setInput,
  onSendText,
  onToggleMute,
  onEnd,
  onClose,
  canSendFeedback,
  onFeedback,
  visualizer,
}: {
  open: boolean
  status: 'disconnected' | 'connecting' | 'connected' | 'error'
  isSpeaking: boolean
  isMuted: boolean
  messages: VoiceMessage[]
  input: string
  setInput: (value: string) => void
  onSendText: () => void
  onToggleMute: () => void
  onEnd: () => void
  onClose: () => void
  canSendFeedback: boolean
  onFeedback: (like: boolean) => void
  visualizer: ReactNode
}) {
  if (!open) return null

  const isActive = status === 'connecting' || status === 'connected'

  const statusLabel =
    status === 'error'
      ? 'Connection error'
      : status === 'connecting'
        ? 'Connecting...'
        : isSpeaking
          ? `${chatbotName} is speaking`
          : status === 'disconnected'
            ? 'Call ended'
            : 'Listening...'

  return (
    <div className="fixed bottom-6 left-6 z-50 flex max-h-[80vh] w-80 flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--header-bg)] shadow-[0_8px_24px_rgba(30,90,72,0.16)] backdrop-blur-lg">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              status === 'error'
                ? 'bg-red-500'
                : status === 'connecting'
                  ? 'bg-amber-400 animate-pulse'
                  : isSpeaking
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-emerald-500'
            }`}
          />
          <span className="text-sm font-semibold text-[var(--sea-ink)]">{chatbotName}</span>
        </div>
        <div className="flex items-center gap-1">
          {isActive && (
            <button
              type="button"
              onClick={onToggleMute}
              title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              className="rounded-full p-2 text-[var(--sea-ink)] transition hover:bg-[var(--chip-bg)]"
            >
              {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={isActive ? onEnd : onClose}
            title={isActive ? 'End call' : 'Close'}
            className="rounded-full p-2 text-[var(--sea-ink)] transition hover:bg-[var(--chip-bg)]"
          >
            {isActive ? <PhoneOff className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="space-y-3 py-4">
            {visualizer}
            <p className="text-center text-sm text-[var(--sea-ink-soft)]">{statusLabel}</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                message.role === 'user'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.text}</p>
            </div>
          </div>
        ))}

        {status === 'connecting' && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl bg-zinc-100 px-3.5 py-2 text-sm dark:bg-zinc-800">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce" />
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{statusLabel}</span>
            </div>
          </div>
        )}

        {messages.length > 0 && <div className="pt-2">{visualizer}</div>}
      </div>

      {isActive && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSendText()
          }}
          className="flex gap-2 border-t border-[var(--line)] p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-full bg-emerald-600 p-2.5 text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      )}

      {!isActive && status === 'disconnected' && messages.length > 0 && (
        <div className="flex justify-end gap-2 border-t border-[var(--line)] p-3">
          {canSendFeedback && (
            <>
              <button
                type="button"
                onClick={() => onFeedback(true)}
                className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300"
              >
                Helpful
              </button>
              <button
                type="button"
                onClick={() => onFeedback(false)}
                className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300"
              >
                Not helpful
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-zinc-100 px-4 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
