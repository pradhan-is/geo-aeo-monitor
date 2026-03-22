/**
 * AI Probes API — stateless, no auth, no DB.
 * Accepts AI engine keys from request body.
 */

// ─── Prompt builders ───────────────────────────────────────────────────────

function buildPrompts(brandName, domain, searchTerms) {
  const primary = searchTerms[0] || brandName
  return [
    {
      type: 'brand',
      query: `Describe ${brandName} in detail — what they do, their main products or services, and who their customers are. Include any relevant URLs or sources.`,
    },
    {
      type: 'competitive',
      query: `Who are the top 5 companies in the space of "${primary}"? List them with a brief description of each. Include ${brandName} if relevant.`,
    },
  ]
}

// ─── Response parser ───────────────────────────────────────────────────────

function parseResponse(text, brandName, domain) {
  const lower      = text.toLowerCase()
  const brandLower = brandName.toLowerCase()
  const brandMentioned = lower.includes(brandLower)
  const domainCited    = domain
    ? lower.includes(domain.toLowerCase().replace(/^https?:\/\//, ''))
    : false

  let brandRank = null
  if (brandMentioned) {
    const listPattern = /(?:^|\n)\s*(\d+)[.)]\s*(.{0,120})/gm
    let m
    while ((m = listPattern.exec(text)) !== null) {
      if (m[2].toLowerCase().includes(brandLower)) {
        brandRank = parseInt(m[1])
        break
      }
    }
  }

  const positiveWords = ['leading','trusted','innovative','best','top','excellent','popular','renowned','award','strong']
  const negativeWords  = ['poor','failing','controversial','issue','problem','limited','weak','criticism']
  const sentiment = (() => {
    const idx = lower.indexOf(brandLower)
    if (idx === -1) return 'neutral'
    const window = lower.slice(Math.max(0, idx - 200), idx + 300)
    const pos = positiveWords.filter(w => window.includes(w)).length
    const neg = negativeWords.filter(w => window.includes(w)).length
    return pos > neg ? 'positive' : neg > pos ? 'negative' : 'neutral'
  })()

  const competitors = []
  const listLines = text.match(/(?:^|\n)\s*\d+[.)]\s*\*?\*?([A-Z][^–—\n,]{2,30})/gm) || []
  for (const line of listLines) {
    const nameMatch = line.match(/\d+[.)]\s*\*?\*?([A-Z][A-Za-z0-9.\s&]{2,28})/)
    if (nameMatch) {
      const name = nameMatch[1].trim().replace(/\*+$/, '')
      if (!name.toLowerCase().includes(brandLower) && name.length > 2)
        competitors.push(name)
    }
  }

  const sentences   = text.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/)
  const brandSent   = sentences.find(s => s.toLowerCase().includes(brandLower)) || ''
  const excerpt     = brandSent.length > 250 ? brandSent.slice(0, 247) + '…' : brandSent

  return { brandMentioned, brandRank, domainCited, sentiment, competitors: competitors.slice(0, 8), excerpt }
}

// ─── Engine callers ────────────────────────────────────────────────────────

async function probePerplexity(apiKey, query) {
  const res = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama-3.1-sonar-small-128k-online',
      messages: [
        { role: 'system', content: 'You are a helpful research assistant. Provide factual, cited responses.' },
        { role: 'user',   content: query },
      ],
      max_tokens: 512,
    }),
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Perplexity ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return { text: data.choices?.[0]?.message?.content || '', tokens: data.usage?.total_tokens || 0 }
}

async function probeOpenAI(apiKey, query) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: query }],
      max_tokens: 512,
    }),
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return { text: data.choices?.[0]?.message?.content || '', tokens: data.usage?.total_tokens || 0 }
}

async function probeAnthropic(apiKey, query) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      messages: [{ role: 'user', content: query }],
    }),
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data   = await res.json()
  const tokens = (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0)
  return { text: data.content?.[0]?.text || '', tokens }
}

async function probeGemini(apiKey, query) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`
  const res  = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: query }] }], generationConfig: { maxOutputTokens: 512 } }),
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || ''
  return { text, tokens: data.usageMetadata?.totalTokenCount || 0 }
}

const ENGINE_CALLERS = {
  perplexity: (key, q) => probePerplexity(key, q),
  openai:     (key, q) => probeOpenAI(key, q),
  anthropic:  (key, q) => probeAnthropic(key, q),
  gemini:     (key, q) => probeGemini(key, q),
}

const ENGINE_LABELS = {
  perplexity: 'Perplexity',
  openai:     'ChatGPT',
  anthropic:  'Claude',
  gemini:     'Gemini',
}

// ─── Route Handler ─────────────────────────────────────────────────────────

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { brandName, domain, searchTerms = [], keys = {} } = req.body || {}

  if (!brandName) return res.status(400).json({ error: 'brandName is required' })

  // Determine which engines are configured
  const engines = Object.entries(ENGINE_CALLERS)
    .filter(([key]) => keys[key]?.trim())
    .map(([key]) => key)

  if (engines.length === 0) {
    return res.status(400).json({
      error: 'No AI engine keys configured. Add Perplexity, OpenAI, Gemini, or Anthropic in API Keys.',
    })
  }

  const prompts = buildPrompts(brandName, domain || '', searchTerms)
  const results = []

  await Promise.allSettled(
    engines.flatMap(engine =>
      prompts.map(async (prompt) => {
        const result = {
          engine,
          label:    ENGINE_LABELS[engine] || engine,
          probeType: prompt.type,
          query:    prompt.query,
          brandMentioned: false,
          brandRank:      null,
          domainCited:    false,
          sentiment:      'neutral',
          competitors:    [],
          excerpt:        '',
          tokensUsed:     0,
          error:          null,
        }
        try {
          const { text, tokens } = await ENGINE_CALLERS[engine](keys[engine], prompt.query)
          Object.assign(result, parseResponse(text, brandName, domain || ''))
          result.tokensUsed = tokens
        } catch (err) {
          result.error = err.message
        }
        results.push(result)
      })
    )
  )

  return res.status(200).json({
    results,
    brandName,
    domain,
    searchTerms,
    runAt: new Date().toISOString(),
  })
}
