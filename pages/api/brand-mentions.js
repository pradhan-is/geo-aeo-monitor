/**
 * Brand Monitor API — stateless, no DB, no auth.
 * Accepts POST { brandName, domain, searchTerms, keys }
 * Fetches from free engines (Reddit, HN, GDELT) always.
 * Fetches from paid engines if API keys are provided.
 * Returns { mentions, analytics, errors, syncedAt }
 */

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

function channelFor(key) {
  const map = {
    newsapi:'news', currentsapi:'news', thenewsapi:'news', gdelt:'news', google_news:'news',
    reddit:'social', hackernews:'forum', mastodon:'social',
    brand24:'social', mention:'social', brandwatch:'social',
    meltwater:'news', cision:'news', semrush_brand:'search',
  }
  return map[key] || 'web'
}

async function fetchReddit(brandName, subreddit) {
  const q = encodeURIComponent(brandName)
  const sub = subreddit ? `/r/${subreddit}` : ''
  const url = `https://www.reddit.com${sub}/search.json?q=${q}&sort=new&limit=25&restrict_sr=${subreddit ? 'true' : 'false'}`
  const res = await fetch(url, { headers: { 'User-Agent': 'BrandMonitor/1.0' } })
  if (!res.ok) throw new Error(`Reddit ${res.status}`)
  const data = await res.json()
  return (data.data?.children || []).map(c => ({
    connector_key: 'reddit',
    source_name: `r/${c.data.subreddit}`,
    channel: 'social',
    title: c.data.title || '',
    url: `https://www.reddit.com${c.data.permalink}`,
    snippet: (c.data.selftext || '').slice(0, 300),
    author: `u/${c.data.author}`,
    published_at: Math.floor(c.data.created_utc),
    reach: c.data.ups,
  }))
}

async function fetchHackerNews(brandName) {
  const q = encodeURIComponent(brandName)
  const url = `https://hn.algolia.com/api/v1/search_by_date?query=${q}&tags=(story,comment)&hitsPerPage=20`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HackerNews ${res.status}`)
  const data = await res.json()
  return (data.hits || []).map(h => ({
    connector_key: 'hackernews',
    source_name: 'Hacker News',
    channel: 'forum',
    title: h.title || (h.comment_text || '').slice(0, 80),
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    snippet: (h.comment_text || '').slice(0, 300),
    author: h.author || '',
    published_at: h.created_at_i || Math.floor(Date.now() / 1000),
    reach: h.points,
  }))
}

async function fetchGDELT(brandName) {
  const q = encodeURIComponent(`"${brandName}"`)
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
  }))
}

async function fetchNewsAPI(apiKey, brandName) {
  const q = encodeURIComponent(`"${brandName}"`)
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
  }))
}

async function fetchCurrentsAPI(apiKey, brandName) {
  const q = encodeURIComponent(brandName)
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
  }))
}

async function fetchTheNewsAPI(apiKey, brandName) {
  const q = encodeURIComponent(brandName)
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

async function fetchGoogleNews(apiKey, brandName, domain) {
  const queries = [brandName]
  // If domain provided, also search for articles referencing the brand site
  if (domain) queries.push('"' + domain + '"')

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

    // SearchAPI Google News returns organic_results or news_results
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
        // flag articles found via the domain URL query
        via_domain_url: q !== brandName,
      })
    }
  }
  return results
}

function buildAnalytics(mentions) {
  const chMap = {}
  const sentMap = {}
  const srcMap = {}
  const dayMap = {}

  const now = Date.now()
  const thirtyDaysAgo = Math.floor((now - 30 * 24 * 60 * 60 * 1000) / 1000)

  mentions.forEach(m => {
    chMap[m.channel] = (chMap[m.channel] || 0) + 1
    sentMap[m.sentiment] = (sentMap[m.sentiment] || 0) + 1
    srcMap[m.source_name] = (srcMap[m.source_name] || 0) + 1
    if (m.published_at >= thirtyDaysAgo) {
      const day = new Date(m.published_at * 1000).toISOString().slice(0, 10)
      dayMap[day] = (dayMap[day] || 0) + 1
    }
  })

  // Fill 30-day trend with all days
  const trend = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    trend.push({ day: d, n: dayMap[d] || 0 })
  }

  return {
    channels: Object.entries(chMap).sort((a, b) => b[1] - a[1]).map(([channel, n]) => ({ channel, n })),
    sentiments: Object.entries(sentMap).map(([sentiment, n]) => ({ sentiment, n })),
    trend,
    topSources: Object.entries(srcMap).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([source_name, n]) => ({ source_name, n })),
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { brandName, domain = '', searchTerms = [], keys = {} } = req.body || {}
  if (!brandName?.trim()) return res.status(400).json({ error: 'brandName is required' })

  const errors = []
  const raw = []
  const add = arr => r => arr.push(...r)
  const err = engine => e => errors.push({ engine, error: String(e) })

  const freeJobs = [
    fetchReddit(brandName, keys.reddit_subreddit).then(add(raw)).catch(err('reddit')),
    fetchHackerNews(brandName).then(add(raw)).catch(err('hackernews')),
    fetchGDELT(brandName).then(add(raw)).catch(err('gdelt')),
  ]

  const paidJobs = []
  if (keys.searchapi)     paidJobs.push(fetchGoogleNews(keys.searchapi, brandName, domain).then(add(raw)).catch(err('google_news')))
  if (keys.newsapi)       paidJobs.push(fetchNewsAPI(keys.newsapi, brandName).then(add(raw)).catch(err('newsapi')))
  if (keys.currentsapi)   paidJobs.push(fetchCurrentsAPI(keys.currentsapi, brandName).then(add(raw)).catch(err('currentsapi')))
  if (keys.thenewsapi)    paidJobs.push(fetchTheNewsAPI(keys.thenewsapi, brandName).then(add(raw)).catch(err('thenewsapi')))
  if (keys.brand24)       paidJobs.push(fetchBrand24(keys.brand24, brandName).then(add(raw)).catch(err('brand24')))
  if (keys.mention_token && keys.mention_account_id)
    paidJobs.push(fetchMention(keys.mention_token, keys.mention_account_id, brandName).then(add(raw)).catch(err('mention')))
  if (keys.brandwatch_token && keys.brandwatch_project_id)
    paidJobs.push(fetchBrandwatch(keys.brandwatch_token, keys.brandwatch_project_id, brandName).then(add(raw)).catch(err('brandwatch')))
  if (keys.meltwater)     paidJobs.push(fetchMeltwater(keys.meltwater, brandName).then(add(raw)).catch(err('meltwater')))
  if (keys.cision)        paidJobs.push(fetchCision(keys.cision, brandName).then(add(raw)).catch(err('cision')))

  await Promise.all([...freeJobs, ...paidJobs])

  // Deduplicate by URL
  const seen = new Set()
  const deduped = []
  let id = 0
  for (const r of raw) {
    if (!r.url || seen.has(r.url)) continue
    seen.add(r.url)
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
      published_at: r.published_at || Math.floor(Date.now() / 1000),
      reach: r.reach ?? null,
      via_domain_url: r.via_domain_url || false,
    })
  }

  deduped.sort((a, b) => b.published_at - a.published_at)

  return res.status(200).json({
    mentions: deduped,
    analytics: buildAnalytics(deduped),
    errors,
    syncedAt: new Date().toISOString(),
  })
}
