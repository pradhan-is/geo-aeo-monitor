/**
 * Brand Monitor API
 * Accepts POST { brandName, brandDescription, geoGoals, monitoredDomains, searchTerms,
 *                keys, monitoringPeriodDays, configId? }
 * Fetches from free engines (Reddit, HN, GDELT) always — for brandName + all searchTerms.
 * Fetches from paid engines if API keys are provided.
 * Each result carries matched_domain: string|null when its URL references a monitored domain.
 * Returns { mentions, analytics, errors, syncedAt, syncId? }
 *
 * When configId is provided and Supabase is configured, results are persisted:
 *   - Mentions are upserted into brand_mentions (deduplicated by config_id + url)
 *   - A brand_syncs record is created with analytics + mention count
 */

import { getServerClient } from '../../lib/supabase-server'
import { expiresAt }       from '../../lib/cache-ttl'

function detectSentiment(text, brandName) {
  const lower = text.toLowerCase()
  const brandLower = brandName.toLowerCase()
  const idx = lower.indexOf(brandLower)
  if (idx === -1) return 'neutral'
  const window = lower.slice(Math.max(0, idx - 200), idx + 300)
  const pos = ['leading','trusted','innovative','best','top','excellent','popular','award','strong',
    'growth','launch','raises','expands','wins','praised','success','record','partnership'].filter(w => window.includes(w)).length
  const neg = ['poor','failing','controversial','issue','problem','limited','weak','criticism',
    'lawsuit','breach','outage','drops','loses','scandal','hack','fraud','decline'].filter(w => window.includes(w)).length
  return pos > neg ? 'positive' : neg > pos ? 'negative' : 'neutral'
}

function normaliseDomain(d) {
  return (d || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').trim()
}

function findMatchedDomain(url, snippet, domains) {
  if (!domains.length) return null
  const haystack = ((url || '') + ' ' + (snippet || '')).toLowerCase()
  return domains.find(d => d && haystack.includes(d)) || null
}

function channelFor(key) {
  const map = {
    newsapi:'news', currentsapi:'news', thenewsapi:'news', gdelt:'news', google_news:'news',
    reddit:'social', hackernews:'forum', mastodon:'social',
    brand24:'social', mention:'social', brandwatch:'social',
    meltwater:'news', cision:'news', semrush_brand:'search',
  }
  return map[key] || 'web'
}

function mentionContains(title, body, query) {
  const haystack = ((title || '') + ' ' + (body || '')).toLowerCase()
  return haystack.includes(query.toLowerCase())
}

async function fetchReddit(query, subreddit) {
  // Use exact-phrase quoting so Reddit matches the literal brand/keyword string
  const q = encodeURIComponent('"' + query + '"')
  const sub = subreddit ? `/r/${subreddit}` : ''
  const url = `https://www.reddit.com${sub}/search.json?q=${q}&sort=relevance&limit=25&restrict_sr=${subreddit ? 'true' : 'false'}&type=link,self`
  const res = await fetch(url, { headers: { 'User-Agent': 'BrandMonitor/1.0' } })
  if (!res.ok) throw new Error(`Reddit ${res.status}`)
  const data = await res.json()
  return (data.data?.children || [])
    .map(c => ({
      connector_key: 'reddit',
      source_name: `r/${c.data.subreddit}`,
      channel: 'social',
      title: c.data.title || '',
      url: `https://www.reddit.com${c.data.permalink}`,
      snippet: (c.data.selftext || '').slice(0, 300),
      author: `u/${c.data.author}`,
      published_at: Math.floor(c.data.created_utc),
      reach: c.data.ups,
      matched_query: query,
    }))
    // Only keep posts where the query appears in title or body
    .filter(r => mentionContains(r.title, r.snippet, query))
}

async function fetchHackerNews(query) {
  // Use relevance-ranked search (not date-first) and require exact phrase match
  const q = encodeURIComponent('"' + query + '"')
  // Search stories and comments separately — story titles are separate from comment text
  const [storiesRes, commentsRes] = await Promise.all([
    fetch(`https://hn.algolia.com/api/v1/search?query=${q}&tags=story&hitsPerPage=15`),
    fetch(`https://hn.algolia.com/api/v1/search?query=${q}&tags=comment&hitsPerPage=10`),
  ])
  if (!storiesRes.ok) throw new Error(`HackerNews stories ${storiesRes.status}`)
  if (!commentsRes.ok) throw new Error(`HackerNews comments ${commentsRes.status}`)
  const [storiesData, commentsData] = await Promise.all([storiesRes.json(), commentsRes.json()])

  const stories = (storiesData.hits || [])
    .filter(h => mentionContains(h.title, h.story_text, query))
    .map(h => ({
      connector_key: 'hackernews',
      source_name: 'Hacker News',
      channel: 'forum',
      title: h.title || '',
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      snippet: (h.story_text || '').slice(0, 300),
      author: h.author || '',
      published_at: h.created_at_i || Math.floor(Date.now() / 1000),
      reach: h.points,
      matched_query: query,
    }))

  const comments = (commentsData.hits || [])
    .filter(h => mentionContains(h.story_title, h.comment_text, query))
    .map(h => ({
      connector_key: 'hackernews',
      source_name: 'Hacker News',
      channel: 'forum',
      title: h.story_title || (h.comment_text || '').slice(0, 80),
      url: `https://news.ycombinator.com/item?id=${h.objectID}`,
      snippet: (h.comment_text || '').slice(0, 300),
      author: h.author || '',
      published_at: h.created_at_i || Math.floor(Date.now() / 1000),
      reach: h.points,
      matched_query: query,
    }))

  return [...stories, ...comments]
}

async function fetchGDELT(query) {
  const q = encodeURIComponent(`"${query}"`)
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${q}&mode=artlist&maxrecords=20&format=json&sort=DateDesc`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GDELT ${res.status}`)
  const data = await res.json()
  return (data.articles || []).map(a => ({
    connector_key: 'gdelt',
    source_name: a.domain || 'GDELT',
    channel: 'news',
    title: a.title || '',
    url: a.url || '',
    snippet: '',
    author: '',
    published_at: a.seendate
      ? Math.floor(new Date(a.seendate.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6')).getTime() / 1000)
      : Math.floor(Date.now() / 1000),
    reach: null,
    matched_query: query,
  }))
}

async function fetchNewsAPI(apiKey, query) {
  const q = encodeURIComponent(`"${query}"`)
  const url = `https://newsapi.org/v2/everything?q=${q}&sortBy=publishedAt&pageSize=20&apiKey=${apiKey}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`NewsAPI ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return (data.articles || []).map(a => ({
    connector_key: 'newsapi',
    source_name: a.source?.name || 'NewsAPI',
    channel: 'news',
    title: a.title || '',
    url: a.url || '',
    snippet: a.description || '',
    author: a.author || '',
    published_at: a.publishedAt ? Math.floor(new Date(a.publishedAt).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: null,
    matched_query: query,
  }))
}

async function fetchCurrentsAPI(apiKey, query) {
  const q = encodeURIComponent(query)
  const url = `https://api.currentsapi.services/v1/search?keywords=${q}&language=en&apiKey=${apiKey}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`CurrentsAPI ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return (data.news || []).map(a => ({
    connector_key: 'currentsapi',
    source_name: 'Currents API',
    channel: 'news',
    title: a.title || '',
    url: a.url || '',
    snippet: a.description || '',
    author: Array.isArray(a.author) ? a.author.join(', ') : (a.author || ''),
    published_at: a.published ? Math.floor(new Date(a.published).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: null,
    matched_query: query,
  }))
}

async function fetchTheNewsAPI(apiKey, query) {
  const q = encodeURIComponent(query)
  const url = `https://api.thenewsapi.com/v1/news/all?search=${q}&language=en&api_token=${apiKey}&limit=20`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`TheNewsAPI ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return (data.data || []).map(a => ({
    connector_key: 'thenewsapi',
    source_name: a.source || 'TheNewsAPI',
    channel: 'news',
    title: a.title || '',
    url: a.url || '',
    snippet: a.description || '',
    author: '',
    published_at: a.published_at ? Math.floor(new Date(a.published_at).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: null,
    matched_query: query,
  }))
}

async function fetchBrand24(apiKey, brandName) {
  const res = await fetch('https://api.brand24.com/v3/mentions/', {
    headers: { Authorization: `Token ${apiKey}`, 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error(`Brand24 ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  const lower = brandName.toLowerCase()
  return (data.objects || [])
    .filter(m => (m.title + m.description).toLowerCase().includes(lower))
    .map(m => ({
      connector_key: 'brand24',
      source_name: m.source || 'Brand24',
      channel: channelFor('brand24'),
      title: m.title || '',
      url: m.url || '',
      snippet: m.description || '',
      author: m.author || '',
      published_at: m.added ? Math.floor(new Date(m.added).getTime() / 1000) : Math.floor(Date.now() / 1000),
      reach: m.reach || null,
      matched_query: brandName,
    }))
}

async function fetchMention(token, accountId, brandName) {
  const res = await fetch(`https://api.mention.com/api/accounts/${accountId}/alerts`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Mention ${res.status}`)
  const data = await res.json()
  const alertId = data.alerts?.[0]?.id
  if (!alertId) return []
  const r2 = await fetch(`https://api.mention.com/api/accounts/${accountId}/alerts/${alertId}/mentions?limit=20`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!r2.ok) throw new Error(`Mention mentions ${r2.status}`)
  const d2 = await r2.json()
  return (d2.mentions || []).map(m => ({
    connector_key: 'mention',
    source_name: m.type || 'Mention',
    channel: channelFor('mention'),
    title: m.title || '',
    url: m.original_url || '',
    snippet: m.description || '',
    author: m.author_name || '',
    published_at: m.published_at ? Math.floor(new Date(m.published_at).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: m.reach || null,
    matched_query: brandName,
  }))
}

async function fetchBrandwatch(token, projectId, brandName) {
  const q = encodeURIComponent(`"${brandName}"`)
  const res = await fetch(`https://api.brandwatch.com/projects/${projectId}/data/mentions?q=${q}&pageSize=20`, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error(`Brandwatch ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return (data.results || []).map(m => ({
    connector_key: 'brandwatch',
    source_name: m.domain || 'Brandwatch',
    channel: 'social',
    title: m.title || '',
    url: m.url || '',
    snippet: m.snippet || '',
    author: m.author || '',
    published_at: m.date ? Math.floor(new Date(m.date).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: m.reach || null,
    matched_query: brandName,
  }))
}

async function fetchMeltwater(apiKey, brandName) {
  const res = await fetch('https://api.meltwater.com/v2/searches/', {
    method: 'POST',
    headers: { 'user-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: { one_of: [brandName] }, document_types: ['news', 'social'] }),
  })
  if (!res.ok) throw new Error(`Meltwater ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return (data.documents || []).map(m => ({
    connector_key: 'meltwater',
    source_name: m.source_name || 'Meltwater',
    channel: 'news',
    title: m.title || '',
    url: m.url || '',
    snippet: m.summary || '',
    author: m.author_name || '',
    published_at: m.publish_date ? Math.floor(new Date(m.publish_date).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: m.reach || null,
    matched_query: brandName,
  }))
}

async function fetchCision(token, brandName) {
  const res = await fetch(`https://api.cision.com/media-monitoring/v1/mentions?q=${encodeURIComponent(brandName)}&limit=20`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Cision ${res.status}: ${(await res.text()).slice(0, 120)}`)
  const data = await res.json()
  return (data.data || []).map(m => ({
    connector_key: 'cision',
    source_name: m.sourceName || 'Cision',
    channel: 'news',
    title: m.title || '',
    url: m.url || '',
    snippet: m.snippet || '',
    author: m.author || '',
    published_at: m.publishDate ? Math.floor(new Date(m.publishDate).getTime() / 1000) : Math.floor(Date.now() / 1000),
    reach: m.reach || null,
    matched_query: brandName,
  }))
}

function parseRelativeDate(dateStr) {
  if (!dateStr) return Math.floor(Date.now() / 1000)
  const direct = new Date(dateStr)
  if (!isNaN(direct.getTime())) return Math.floor(direct.getTime() / 1000)
  const now = Date.now()
  const m = dateStr.match(/(\d+)\s+(second|minute|hour|day|week|month|year)/)
  if (!m) return Math.floor(now / 1000)
  const n = parseInt(m[1], 10)
  const ms = { second:1000, minute:60000, hour:3600000, day:86400000, week:604800000, month:2592000000, year:31536000000 }
  return Math.floor((now - n * (ms[m[2]] || 0)) / 1000)
}

async function fetchGoogleNews(apiKey, query, domains) {
  const queries = [query]
  // Also search for each monitored domain to find coverage
  domains.forEach(d => { if (d) queries.push('"' + d + '"') })

  const seen = new Set()
  const results = []

  for (const q of queries) {
    const url = new URL('https://www.searchapi.io/api/v1/search')
    url.searchParams.set('engine',  'google_news')
    url.searchParams.set('q',       q)
    url.searchParams.set('api_key', apiKey)
    url.searchParams.set('num',     '20')

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) throw new Error('SearchAPI Google News ' + res.status + ': ' + (await res.text()).slice(0, 120))
    const data = await res.json()

    const articles = data.organic_results || data.news_results || []
    for (const a of articles) {
      const link = a.link || a.url || ''
      if (!link || seen.has(link)) continue
      seen.add(link)
      results.push({
        connector_key: 'google_news',
        source_name:   a.source?.name || (typeof a.source === 'string' ? a.source : '') || 'Google News',
        channel:       'news',
        title:         a.title    || '',
        url:           link,
        snippet:       a.snippet  || a.description || '',
        author:        '',
        published_at:  parseRelativeDate(a.date || a.published_date || ''),
        reach:         null,
        matched_query: q,
      })
    }
  }
  return results
}

function buildAnalytics(mentions, periodDays) {
  const chMap = {}
  const sentMap = {}
  const srcMap = {}
  const dayMap = {}
  const queryMap = {}
  const domainMap = {}

  mentions.forEach(m => {
    chMap[m.channel] = (chMap[m.channel] || 0) + 1
    sentMap[m.sentiment] = (sentMap[m.sentiment] || 0) + 1
    srcMap[m.source_name] = (srcMap[m.source_name] || 0) + 1
    if (m.matched_query) queryMap[m.matched_query] = (queryMap[m.matched_query] || 0) + 1
    if (m.matched_domain) domainMap[m.matched_domain] = (domainMap[m.matched_domain] || 0) + 1
    const day = new Date(m.published_at * 1000).toISOString().slice(0, 10)
    dayMap[day] = (dayMap[day] || 0) + 1
  })

  const now = Date.now()
  const trend = []
  for (let i = periodDays - 1; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    trend.push({ day: d, n: dayMap[d] || 0 })
  }

  return {
    channels:   Object.entries(chMap).sort((a, b) => b[1] - a[1]).map(([channel, n]) => ({ channel, n })),
    sentiments: Object.entries(sentMap).map(([sentiment, n]) => ({ sentiment, n })),
    trend,
    topSources: Object.entries(srcMap).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([source_name, n]) => ({ source_name, n })),
    byQuery:    Object.entries(queryMap).sort((a, b) => b[1] - a[1]).map(([query, n]) => ({ query, n })),
    byDomain:   Object.entries(domainMap).sort((a, b) => b[1] - a[1]).map(([domain, n]) => ({ domain, n })),
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const {
    brandName,
    monitoredDomains = [],
    domain = '',
    searchTerms = [],
    keys = {},
    monitoringPeriodDays = 90,
    configId = null,
    orgId    = null,
  } = req.body || {}
  if (!brandName?.trim()) return res.status(400).json({ error: 'brandName is required' })
  const periodDays = Math.min(Math.max(parseInt(monitoringPeriodDays, 10) || 90, 30), 90)

  // Build normalised domain list (support both new monitoredDomains[] and legacy single domain)
  const allDomains = [...new Set([
    ...(Array.isArray(monitoredDomains) ? monitoredDomains : []),
    ...(domain ? [domain] : []),
  ].map(normaliseDomain).filter(Boolean))]

  // All queries: brandName first, then each searchTerm — cap at 5 to avoid rate-limiting
  const allQueries = [...new Set([brandName.trim(), ...searchTerms.map(t => t.trim())].filter(Boolean))].slice(0, 5)

  const errors = []
  const raw = []
  const add = arr => r => arr.push(...r)
  const err = engine => e => errors.push({ engine, error: String(e) })

  // Free sources — run for every query
  const freeJobs = allQueries.flatMap(q => [
    fetchReddit(q, keys.reddit_subreddit).then(add(raw)).catch(err('reddit:' + q)),
    fetchHackerNews(q).then(add(raw)).catch(err('hackernews:' + q)),
    fetchGDELT(q).then(add(raw)).catch(err('gdelt:' + q)),
  ])

  // Paid sources — run for brandName only (they have their own internal matching)
  const paidJobs = []
  if (keys.searchapi)     paidJobs.push(fetchGoogleNews(keys.searchapi, brandName.trim(), allDomains).then(add(raw)).catch(err('google_news')))
  if (keys.newsapi)       paidJobs.push(fetchNewsAPI(keys.newsapi, brandName.trim()).then(add(raw)).catch(err('newsapi')))
  if (keys.currentsapi)   paidJobs.push(fetchCurrentsAPI(keys.currentsapi, brandName.trim()).then(add(raw)).catch(err('currentsapi')))
  if (keys.thenewsapi)    paidJobs.push(fetchTheNewsAPI(keys.thenewsapi, brandName.trim()).then(add(raw)).catch(err('thenewsapi')))
  if (keys.brand24)       paidJobs.push(fetchBrand24(keys.brand24, brandName.trim()).then(add(raw)).catch(err('brand24')))
  if (keys.mention_token && keys.mention_account_id)
    paidJobs.push(fetchMention(keys.mention_token, keys.mention_account_id, brandName.trim()).then(add(raw)).catch(err('mention')))
  if (keys.brandwatch_token && keys.brandwatch_project_id)
    paidJobs.push(fetchBrandwatch(keys.brandwatch_token, keys.brandwatch_project_id, brandName.trim()).then(add(raw)).catch(err('brandwatch')))
  if (keys.meltwater)     paidJobs.push(fetchMeltwater(keys.meltwater, brandName.trim()).then(add(raw)).catch(err('meltwater')))
  if (keys.cision)        paidJobs.push(fetchCision(keys.cision, brandName.trim()).then(add(raw)).catch(err('cision')))

  await Promise.all([...freeJobs, ...paidJobs])

  // Cutoff timestamp — drop anything older than the monitoring period
  const cutoffTs = Math.floor((Date.now() - periodDays * 24 * 60 * 60 * 1000) / 1000)

  // Deduplicate by URL, annotate matched_domain
  const seen = new Set()
  const deduped = []
  let id = 0
  for (const r of raw) {
    if (!r.url || seen.has(r.url)) continue
    seen.add(r.url)
    const ts = r.published_at || Math.floor(Date.now() / 1000)
    if (ts < cutoffTs) continue  // outside monitoring window
    const text = `${r.title || ''} ${r.snippet || ''}`
    deduped.push({
      id: String(++id),
      connector_key: r.connector_key || '',
      source_name: r.source_name || '',
      channel: r.channel || 'web',
      title: (r.title || '').slice(0, 500),
      url: r.url,
      snippet: (r.snippet || '').slice(0, 1000),
      author: r.author || '',
      sentiment: detectSentiment(text, brandName),
      published_at: ts,
      reach: r.reach ?? null,
      matched_query: r.matched_query || brandName,
      matched_domain: findMatchedDomain(r.url, r.snippet, allDomains),
    })
  }

  deduped.sort((a, b) => b.published_at - a.published_at)

  const analytics  = buildAnalytics(deduped, periodDays)
  const syncedAt   = new Date().toISOString()
  let   syncId     = null

  // ── Persist to Supabase (fire-and-forget) ───────────────────────────────────
  const db = getServerClient()

  // Org-based path: upsert mentions directly by (org_id, url)
  if (orgId && db && deduped.length > 0) {
    try {
      const rows = deduped.map(function(m) {
        return {
          org_id:         orgId,
          connector_key:  m.connector_key,
          source_name:    m.source_name,
          channel:        m.channel,
          title:          m.title,
          url:            m.url,
          snippet:        m.snippet,
          author:         m.author,
          sentiment:      m.sentiment,
          published_at:   m.published_at,
          reach:          m.reach,
          matched_query:  m.matched_query,
          matched_domain: m.matched_domain,
        }
      })
      for (let i = 0; i < rows.length; i += 200) {
        await db
          .from('brand_mentions')
          .upsert(rows.slice(i, i + 200), { onConflict: 'org_id,url', ignoreDuplicates: false })
      }
    } catch (_) {}
  }

  // Config-based path (legacy): create sync record + upsert mentions by (config_id, url)
  if (configId && db) {
    try {
      const { data: syncRow, error: syncErr } = await db
        .from('brand_syncs')
        .insert({
          config_id:     configId,
          period_days:   periodDays,
          mention_count: deduped.length,
          analytics,
          errors,
        })
        .select('id')
        .single()

      if (!syncErr && syncRow) {
        syncId = syncRow.id
        if (deduped.length > 0) {
          const rows = deduped.map(function(m) {
            return {
              config_id:      configId,
              sync_id:        syncId,
              connector_key:  m.connector_key,
              source_name:    m.source_name,
              channel:        m.channel,
              title:          m.title,
              url:            m.url,
              snippet:        m.snippet,
              author:         m.author,
              sentiment:      m.sentiment,
              published_at:   m.published_at,
              reach:          m.reach,
              matched_query:  m.matched_query,
              matched_domain: m.matched_domain,
            }
          })
          for (let i = 0; i < rows.length; i += 200) {
            await db
              .from('brand_mentions')
              .upsert(rows.slice(i, i + 200), { onConflict: 'config_id,url', ignoreDuplicates: false })
          }
        }
      }
    } catch (_) {}
  }

  // When org-based: query all accumulated mentions from DB and return the merged full set
  let responseMentions = deduped
  let responseAnalytics = analytics
  if (orgId && db) {
    try {
      const { data: allRows } = await db
        .from('brand_mentions')
        .select('connector_key, source_name, channel, title, url, snippet, author, sentiment, published_at, reach, matched_query, matched_domain, created_at')
        .eq('org_id', orgId)
        .order('published_at', { ascending: false })
        .limit(1000)

      if (allRows && allRows.length > 0) {
        responseMentions  = allRows
        responseAnalytics = buildAnalytics(allRows, periodDays)
      }
    } catch (_) {}
  }

  return res.status(200).json({
    mentions: responseMentions,
    analytics: responseAnalytics,
    periodDays,
    errors,
    syncedAt,
    syncId,
  })
}
