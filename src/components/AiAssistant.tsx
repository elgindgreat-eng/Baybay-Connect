import { motion } from 'framer-motion'
import { Bot, Loader2, Mic, Send, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useLocation } from 'react-router-dom'

const responses: Record<string, string> = {
  default: 'I can help you with city services, reports, and emergencies. Ask me anything!',
  greeting: 'Maayong Adlaw! How can I assist you today?',
  services: 'You can browse city services on the Services page. Popular services include Business Permit, Barangay Clearance, and more.',
  report: 'To report an issue, go to the Report page. You can submit community issues with photos and location.',
  emergency: 'For emergencies, call 911. You can also report emergencies through the app.',
  tourism: 'Discover Baybay destinations on the Explore page. Listings are maintained by the City Tourism Office.',
  bims: 'Barangay Information Management System is available for Barangay Administrators.',
  citizenid: 'Digital Citizen ID provides a secure digital profile with QR code. Available in Digital ID section.',
  business: 'Business Directory lists local businesses with categories, contact info, and hours.',
}

export function AiAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([{ role: 'bot', text: responses.greeting }])
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function speak(text: string) {
    if (!('speechSynthesis' in window)) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-PH'
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
  }

  function handleSend() {
    const text = input.trim()
    if (!text) return
    setMessages((prev) => [...prev, { role: 'user', text }])
    setInput('')
    setTimeout(() => {
      const lower = text.toLowerCase()
      let reply = responses.default
      if (lower.includes('hello') || lower.includes('hi') || lower.includes('kumusta')) reply = responses.greeting
      else if (lower.includes('service')) reply = responses.services
      else if (lower.includes('report')) reply = responses.report
      else if (lower.includes('emergency') || lower.includes('911')) reply = responses.emergency
      else if (lower.includes('tour') || lower.includes('explore')) reply = responses.tourism
      else if (lower.includes('bims') || lower.includes('barangay')) reply = responses.bims
      else if (lower.includes('citizen id') || lower.includes('digital id')) reply = responses.citizenid
      else if (lower.includes('business')) reply = responses.business
      setMessages((prev) => [...prev, { role: 'bot', text: reply }])
      speak(reply)
    }, 400)
  }

  function startListening() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-PH'
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript
      setInput(transcript)
      setListening(false)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    setListening(true)
    recognition.start()
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-ocean to-aqua text-white shadow-lg transition hover:scale-110"
        aria-label="Open AI Assistant"
      >
        <Bot size={24} />
      </button>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-6 right-6 z-50 flex h-[480px] w-[360px] flex-col rounded-2xl bg-surface shadow-2xl border border-line"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-ocean" />
          <span className="font-semibold text-ink">Baybay GO Assistant</span>
        </div>
        <button onClick={() => setOpen(false)} className="text-muted hover:text-ink"><X size={18} /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-ocean text-white' : 'bg-surface-2 text-ink'}`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-line p-3 flex gap-2">
        <button onClick={startListening} className={`p-2 rounded-xl ${listening ? 'bg-danger text-white' : 'bg-surface-2 text-muted'}`} aria-label="Voice input">
          <Mic size={16} />
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask me anything..."
          className="flex-1 field text-sm"
        />
        <button onClick={handleSend} className="p-2 rounded-xl bg-ocean text-white" aria-label="Send">
          <Send size={16} />
        </button>
        <button onClick={() => speak(messages[messages.length - 1]?.text ?? '')} className="p-2 rounded-xl bg-surface-2 text-muted" aria-label="Text to speech">
          <Volume2 size={16} />
        </button>
      </div>
    </motion.div>
  )
}
