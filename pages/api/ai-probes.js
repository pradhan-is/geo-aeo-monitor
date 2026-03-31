/**
 * AI Probes API — stateless, no auth, no DB.
 * Accepts AI engine keys from request body.
 */

import { getServerClient } from '../../lib/supabase-server'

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

function parseResponse(text, brandName, domain, citedUrls = []) {
  const lower      = text.toLowerCase()
  const brandLower = brandName.toLowerCase()
  const brandMentioned = lower.includes(brandLower)

  const domainHost = domain
    ? domain.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
    : ''
  const domainCited = domainHost
    ? lower.includes(domainHost) || citedUrls.some(u => u.toLowerCase().includes(domainHost))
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
  // For search-based engines: rank = position of brand domain in citedUrls
  if (!brandRank && domainHost && citedUrls.length) {
    const idx = citedUrls.findIndex(u => u.toLowerCase().includes(domainHost))
    if (idx >= 0) brandRank = idx + 1
  }

  const positiveWords = ['leading','trusted','innovative','best','top','excellent','popular','renowned','award','strong']
  const negativeWords  = ['poor','failing','controversial','issue','problem','limited','weak','criticism']
  const sentiment = (() => {
    const idx = lower.indexOf(brandLower)
    if (idx === -1) return 'neutral'
    const ctx = lower.slice(Math.max(0, idx - 200), idx + 300)
    const pos = positiveWords.filter(w => ctx.includes(w)).length
    const neg = negativeWords.filter(w => ctx.includes(w)).length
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

  const sentences = text.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/)
  const brandSent = sentences.find(s => s.toLowerCase().includes(brandLower)) || ''
  const excerpt   = brandSent.length > 250 ? brandSent.slice(0, 247) + '...' : brandSent

  return { brandMentioned, brandRank, domainCited, sentiment, competitors: competitors.slice(0, 8), excerpt, citedUrls }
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

// ─── Free engine callers ───────────────────────────────────────────────────

async function probeGroq(apiKey, query) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: query }],
      max_tokens: 512,
    }),
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return { text: data.choices?.[0]?.message?.content || '', tokens: data.usage?.total_tokens || 0 }
}

async function probeTavily(apiKey, query) {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key:        apiKey,
      query,
      search_depth:   'advanced',
      include_answer: true,
      max_results:    7,
    }),
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Tavily ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data       = await res.json()
  const answer     = typeof data.answer === 'string' ? data.answer : ''
  const snippets   = (data.results || []).map(r => (r.title || '') + ' ' + (r.content || '')).join(' ')
  const citedUrls  = (data.results || []).map(r => r.url).filter(Boolean)
  return { text: answer + ' ' + snippets, tokens: 0, citedUrls }
}

async function probeBraveSearch(apiKey, query) {
  const url = new URL('https://api.search.brave.com/res/v1/web/search')
  url.searchParams.set('q',     query)
  url.searchParams.set('count', '10')
  const res = await fetch(url.toString(), {
    headers: {
      Accept:                  'application/json',
      'Accept-Encoding':       'gzip',
      'X-Subscription-Token':  apiKey,
    },
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`Brave ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data      = await res.json()
  const results   = data.web?.results || []
  const text      = results.map(r => (r.title || '') + ' ' + (r.description || '')).join(' ')
  const citedUrls = results.map(r => r.url).filter(Boolean)
  return { text, tokens: 0, citedUrls }
}

async function probeYouCom(apiKey, query) {
  const url = new URL('https://api.ydc-index.io/search')
  url.searchParams.set('query', query)
  const res = await fetch(url.toString(), {
    headers: { 'X-API-Key': apiKey },
    signal: AbortSignal.timeout(30000),
  })
  if (!res.ok) throw new Error(`You.com ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data      = await res.json()
  const aiText    = (data.ai_snippets || []).map(s => s.snippet || '').join(' ')
  const hitText   = (data.hits || []).map(h => (h.title || '') + ' ' + (h.snippets || []).join(' ')).join(' ')
  const citedUrls = (data.hits || []).map(h => h.url).filter(Boolean)
  return { text: aiText + ' ' + hitText, tokens: 0, citedUrls }
}

const ENGINE_CALLERS = {
  // Paid
  perplexity:   (key, q) => probePerplexity(key, q),
  openai:       (key, q) => probeOpenAI(key, q),
  anthropic:    (key, q) => probeAnthropic(key, q),
  gemini:       (key, q) => probeGemini(key, q),
  // Free
  groq:         (key, q) => probeGroq(key, q),
  tavily:       (key, q) => probeTavily(key, q),
  brave_search: (key, q) => probeBraveSearch(key, q),
  you_com:      (key, q) => probeYouCom(key, q),
}

const ENGINE_LABELS = {
  perplexity:   'Perplexity',
  openai:       'ChatGPT',
  anthropic:    'Claude',
  gemini:       'Gemini',
  groq:         'Groq (LLaMA 3.3)',
  tavily:       'Tavily AI',
  brave_search: 'Brave Search',
  you_com:      'You.com',
}

// ─── Route Handler ─────────────────────────────────────────────────────────

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { brandName, domain, searchTerms = [], keys = {}, orgId = null } = req.body || {}

  if (!brandName) return res.status(400).json({ error: 'brandName is required' })

  // Determine which engines are configured
  const engines = Object.entries(ENGINE_CALLERS)
    .filter(([key]) => keys[key]?.trim())
    .map(([key]) => key)

  if (engines.length === 0) {
    return res.status(400).json({
      error: 'No AI engine keys configured. Free options: Groq, Tavily, Brave Search, You.com. Paid: Perplexity, OpenAI, Anthropic, Gemini.',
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
          const { text, tokens, citedUrls = [] } = await ENGINE_CALLERS[engine](keys[engine], prompt.query)
          Object.assign(result, parseResponse(text, brandName, domain || '', citedUrls))
          result.tokensUsed = tokens
        } catch (err) {
          result.error = err.message
        }
        results.push(result)
      })
    )
  )

  const runAt = new Date().toISOString()

  if (orgId) {
    try {
      const db = getServerClient()
      if (db) {
        const cited        = results.filter(r => r.brandMentioned).length
        const total        = results.length
        const citationRate = total > 0 ? Math.round((cited / total) * 10000) / 100 : 0
        const runDate      = runAt.slice(0, 10)

        await db.from('brand_probe_runs').upsert({
          org_id:        orgId,
          run_date:      runDate,
          results:       results,
          cited_count:   cited,
          total_count:   total,
          citation_rate: citationRate,
          brand_name:    brandName,
        }, { onConflict: 'org_id,run_date' })

        // Query all runs for trend data and merge into response
        const { data: allRuns } = await db
          .from('brand_probe_runs')
          .select('run_date, cited_count, total_count, citation_rate, created_at')
          .eq('org_id', orgId)
          .order('run_date', { ascending: true })
          .limit(90)

        const trend = (allRuns || []).map(r => ({
          run_date:      r.run_date,
          cited_count:   r.cited_count,
          total_count:   r.total_count,
          citation_rate: r.citation_rate,
        }))

        return res.status(200).json({ results, brandName, domain, searchTerms, runAt, trend })
      }
    } catch (_) {}
  }

  return res.status(200).json({ results, brandName, domain, searchTerms, runAt, trend: [] })
}
