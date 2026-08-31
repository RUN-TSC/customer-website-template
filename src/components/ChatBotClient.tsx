import { useEffect, useState } from 'react'
import { ChatBot } from './ChatBot'

export function ChatBotClient() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return <ChatBot />
}
