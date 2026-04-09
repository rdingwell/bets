import { type FC, useCallback, useEffect, useRef, useState } from 'react'

function getXsrfToken(): string {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

type Props = {
  bundle: any
  requestId: number
}

type Message = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

function buildBundleSummary(bundle: any): string {
  if (!bundle || typeof bundle !== 'object') return 'No bundle loaded.'

  const entries = Array.isArray(bundle.entry) ? bundle.entry : []
  const resources = entries.map((e: any) => e?.resource).filter(Boolean)

  const counts = new Map<string, number>()
  for (const r of resources) {
    const rt = typeof r.resourceType === 'string' ? r.resourceType : 'Unknown'
    counts.set(rt, (counts.get(rt) ?? 0) + 1)
  }

  const lines: string[] = [`FHIR Bundle with ${resources.length} resources:`]
  for (const [rt, count] of Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`  ${rt}: ${count}`)
  }

  const patient = resources.find((r: any) => r.resourceType === 'Patient')
  if (patient) {
    const names = Array.isArray(patient.name) ? patient.name : []
    const name = names[0]
    const nameStr = name
      ? [
          ...(Array.isArray(name.given) ? name.given : []),
          typeof name.family === 'string' ? name.family : '',
        ]
          .filter(Boolean)
          .join(' ') || name.text || ''
      : ''
    lines.push(`\nPatient: ${nameStr || 'Unknown'}`)
    if (patient.birthDate) lines.push(`DOB: ${patient.birthDate}`)
    if (patient.gender) lines.push(`Gender: ${patient.gender}`)
  }

  return lines.join('\n')
}

const LlmChat: FC<Props> = ({ bundle, requestId }) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [includeFullBundle, setIncludeFullBundle] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || sending) return

    setInput('')
    setError(null)
    setSending(true)

    const userMsg: Message = { role: 'user', content: text }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)

    try {
      const body: any = {
        message: text,
        conversationHistory: updatedMessages.filter((m) => m.role !== 'system'),
        bundleSummary: buildBundleSummary(bundle),
        requestId,
      }
      if (includeFullBundle) {
        body.bundle = bundle
      }

      const resp = await fetch('/api/analysis/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': getXsrfToken(),
        },
        body: JSON.stringify(body),
      })

      if (!resp.ok) {
        const errText = await resp.text()
        throw new Error(`Server error ${resp.status}: ${errText}`)
      }

      const data = await resp.json()
      const assistantMsg: Message = {
        role: 'assistant',
        content: typeof data.content === 'string' ? data.content : JSON.stringify(data),
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch (e: any) {
      setError(e?.message ?? String(e))
    } finally {
      setSending(false)
      textareaRef.current?.focus()
    }
  }, [input, sending, messages, bundle, requestId, includeFullBundle])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendMessage()
      }
    },
    [sendMessage]
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          Chat with an LLM about this patient's FHIR data. The bundle summary is included as context.
        </p>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={includeFullBundle}
            onChange={(e) => setIncludeFullBundle(e.target.checked)}
            className="rounded border-slate-300"
          />
          Include full bundle
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
        <div className="max-h-[24rem] min-h-[12rem] overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-sm text-slate-400 py-8">
              <p>Start a conversation about this patient's data.</p>
              <p className="mt-2 text-xs">Try: "Summarize this patient's care history" or "Are there any abnormal lab results?"</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={[
                'rounded-xl px-4 py-3 text-sm max-w-[85%]',
                m.role === 'user'
                  ? 'bg-blue-600 text-white ml-auto'
                  : 'bg-white border border-slate-200 text-slate-800',
              ].join(' ')}
            >
              <div className="whitespace-pre-wrap break-words">{m.content}</div>
            </div>
          ))}
          {sending && (
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500 max-w-[85%]">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse" />
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse [animation-delay:150ms]" />
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse [animation-delay:300ms]" />
                <span className="ml-1">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-slate-200 bg-white p-3">
          <div className="flex gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about the patient's data..."
              rows={2}
              className="flex-1 min-h-[2.75rem] px-4 py-2.5 bg-white border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="min-h-[2.75rem] px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors self-end"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  )
}

export default LlmChat
