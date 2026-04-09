type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

type ChatRequest = {
  message: string
  conversationHistory: ChatMessage[]
  bundleSummary: string
  bundle?: any
}

const SYSTEM_PROMPT = `You are a clinical data analyst assistant. You help healthcare professionals review and analyze FHIR (Fast Healthcare Interoperability Resources) patient data.

You will be provided with a summary of the patient's FHIR bundle data, and optionally the full bundle. Use this information to answer questions accurately.

Guidelines:
- Be precise and evidence-based in your responses
- Reference specific resources, dates, codes, and values when possible
- If you're uncertain about something, say so clearly
- Present findings in a clear, structured format
- When analyzing trends, note any concerning patterns
- Do not make clinical diagnoses -- present findings for clinical review
- Use standard medical terminology appropriately`

export async function chat(request: ChatRequest): Promise<string> {
  const apiKey = getApiKey()
  const provider = getProvider()

  const systemContent = request.bundle
    ? `${SYSTEM_PROMPT}\n\nFHIR Bundle Summary:\n${request.bundleSummary}\n\nFull FHIR Bundle (JSON):\n${JSON.stringify(request.bundle)}`
    : `${SYSTEM_PROMPT}\n\nFHIR Bundle Summary:\n${request.bundleSummary}`

  const messages: ChatMessage[] = [
    { role: 'system', content: systemContent },
    ...request.conversationHistory,
  ]

  if (provider === 'anthropic') {
    return chatAnthropic(apiKey, messages)
  }
  return chatOpenAI(apiKey, messages)
}

function getApiKey(): string {
  const key =
    process.env.ANTHROPIC_API_KEY ||
    process.env.OPENAI_API_KEY ||
    ''
  if (!key) {
    throw new Error(
      'No LLM API key configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY in your environment.'
    )
  }
  return key
}

function getProvider(): 'anthropic' | 'openai' {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  return 'openai'
}

async function chatAnthropic(apiKey: string, messages: ChatMessage[]): Promise<string> {
  const systemMsg = messages.find((m) => m.role === 'system')
  const nonSystemMsgs = messages.filter((m) => m.role !== 'system')

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemMsg?.content ?? '',
      messages: nonSystemMsgs.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  })

  if (!resp.ok) {
    const text = await resp.text()
    throw new Error(`Anthropic API error ${resp.status}: ${text}`)
  }

  const data = await resp.json()
  const content = data.content?.[0]?.text
  if (typeof content !== 'string') {
    throw new Error('Unexpected Anthropic response format')
  }
  return content
}

async function chatOpenAI(apiKey: string, messages: ChatMessage[]): Promise<string> {
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'gpt-4o',
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      max_tokens: 4096,
    }),
  })

  if (!resp.ok) {
    const text = await resp.text()
    throw new Error(`OpenAI API error ${resp.status}: ${text}`)
  }

  const data = await resp.json()
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string') {
    throw new Error('Unexpected OpenAI response format')
  }
  return content
}
