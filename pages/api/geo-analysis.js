/**
 * GEO Analysis API — stateless, no auth, no DB.
 * Accepts firecrawlKey from request body.
 */

import { getServerClient } from '../../lib/supabase-server'

// ─── GEO Scoring Engine ────────────────────────────────────────────────────

function scorePageContent(url, title, description, markdown, brandDomain) {
  const text  = markdown || ''
  const lower = text.toLowerCase()
  const titleLower = (title || '').toLowerCase()

  const hasDefinitions =
    /\b(is a|is an|refers to|defined as|means that|definition of|what is)\b/.test(lower) ||
    /\b([A-Z][a-z]+ (?:is|are) (?:a|an|the))\b/.test(text)

  const listMatches        = text.match(/^[\s]*[-*•]\s+.+/gm) || []
  const numberedListMatches = text.match(/^[\s]*\d+[.)]\s+.+/gm) || []
  const hasLists = listMatches.length >= 3 || numberedListMatches.length >= 3

  const hasFaqs =
    /\b(faq|frequently asked|common questions?|people also ask)\b/.test(lower) ||
    (text.match(/\?\s*\n/g) || []).length >= 2 ||
    /#{1,3}[^#\n]*\?/.test(text)

  const statsMatches = text.match(/\b\d+(?:\.\d+)?(?:%|percent|million|billion|thousand|x faster|x more|times)\b/gi) || []
  const hasStats = statsMatches.length >= 2

  const stepMatches = text.match(/^[\s]*(?:step\s*)?\d+[.):]?\s+.{10,}/gmi) || []
  const hasStepByStep = stepMatches.length >= 3 ||
    /\b(first,?\s+then|step\s+\d|how to|getting started|to get started)\b/.test(lower)

  const hasComparisons =
    /\b(vs\.?|versus|compared to|comparison|difference between|better than|vs\s)\b/.test(lower)

  const hasExpertQuotes =
    /"[^"]{20,}"/.test(text) ||
    /\b(according to|cited by|source:|references?:|study shows|research shows|experts say)\b/.test(lower)

  const hasTableData =
    /\|.+\|.+\|/.test(text) ||
    /\b(table|chart|graph|data shows|statistics show)\b/.test(lower)

  const headingMatches = text.match(/^#{1,6}\s+.+/gm) || []
  const headingCount   = headingMatches.length

  const wordCount = (text.match(/\b\w+\b/g) || []).length

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10)
  const avgSentenceLength = sentences.length > 0
    ? sentences.reduce((acc, s) => acc + (s.match(/\b\w+\b/g) || []).length, 0) / sentences.length
    : 0

  const stopWords = ['The','This','That','They','When','Where','What','Which','With','From','Into','Over','Under']
  const entities = new Set(
    (text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [])
      .filter(e => e.length > 3 && !stopWords.includes(e))
  )
  const uniqueEntityCount = entities.size

  const hasStructuredData  = /"@type"\s*:|schema\.org|application\/ld\+json/.test(text)
  const hasMetaDescription = Boolean(description && description.length > 50)
  const titleLength        = (title || '').length
  const hasCanonical       = /canonical/.test(lower)

  // Content depth score
  let depthScore = 0
  if (wordCount >= 300) depthScore += 15
  if (wordCount >= 800) depthScore += 15
  if (wordCount >= 1500) depthScore += 10
  if (headingCount >= 3) depthScore += 10
  if (headingCount >= 6) depthScore += 5
  if (hasLists) depthScore += 10
  if (hasStats) depthScore += 10
  if (hasExpertQuotes) depthScore += 10
  if (hasTableData) depthScore += 10
  if (hasFaqs) depthScore += 5
  const contentDepthScore = Math.min(100, depthScore)

  // Topical relevance
  const domainParts   = brandDomain.replace(/^www\./, '').split('.')
  const brandKeyword  = domainParts[0].toLowerCase()
  const brandMentions = (lower.match(new RegExp(`\\b${brandKeyword}\\b`, 'g')) || []).length
  const topicalRelevance = Math.min(100, brandMentions * 8 + (titleLower.includes(brandKeyword) ? 20 : 0))

  // GEO Score
  let score = 0
  score += Math.min(40, contentDepthScore * 0.4)  // Content (40)
  if (hasDefinitions) score += 8
  if (hasLists) score += 6
  if (hasFaqs) score += 7
  if (hasStats) score += 6
  if (hasStepByStep) score += 5
  if (hasComparisons) score += 3
  if (hasStructuredData) score += 5
  if (hasMetaDescription) score += 4
  if (titleLength >= 30 && titleLength <= 70) score += 3
  if (uniqueEntityCount >= 5) score += 3
  if (hasExpertQuotes) score += 4
  if (hasTableData) score += 3
  if (headingCount >= 5) score += 3
  const geoScore = Math.min(100, Math.round(score))

  const strengths  = []
  const weaknesses = []

  if (hasDefinitions) strengths.push('Clear definitions help AI extract answers')
  else weaknesses.push('Add clear definitions ("X is a...")')
  if (hasFaqs) strengths.push('FAQ structure matches AI question-answer format')
  else weaknesses.push('Add FAQ section to capture question-based queries')
  if (hasStats) strengths.push('Statistics & data make content citable')
  else weaknesses.push('Include statistics, percentages, or data points')
  if (hasLists) strengths.push('Structured lists aid AI comprehension')
  else weaknesses.push('Use bullet points or numbered lists for clarity')
  if (hasStepByStep) strengths.push('Step-by-step format is highly AI-citable')
  if (hasStructuredData) strengths.push('Schema markup helps AI understand context')
  else weaknesses.push('Add JSON-LD schema markup (Article, FAQ, HowTo)')
  if (hasMetaDescription) strengths.push('Meta description provides clear page context')
  else weaknesses.push('Write a descriptive meta description (150-160 chars)')
  if (wordCount < 300) weaknesses.push(`Content too thin (${wordCount} words) — aim for 800+`)
  else if (wordCount >= 800) strengths.push(`Substantial content depth (${wordCount} words)`)
  if (headingCount < 3) weaknesses.push('Add more headings (H2/H3) to structure content')
  else if (headingCount >= 5) strengths.push('Well-structured with clear headings hierarchy')
  if (hasComparisons) strengths.push('Comparison content captures vs. search queries')
  if (hasExpertQuotes) strengths.push('Expert quotes add credibility and citability')
  if (titleLength < 30) weaknesses.push('Title too short — be more descriptive')
  else if (titleLength > 70) weaknesses.push('Title too long — trim to under 70 chars')
  if (avgSentenceLength > 25) weaknesses.push('Sentences too long — improve readability')
  else if (avgSentenceLength > 0 && avgSentenceLength <= 20) strengths.push('Concise sentences improve AI extractability')

  return {
    url,
    title: title || url,
    description: description || '',
    geoScore,
    signals: {
      hasDefinitions, hasLists, hasFaqs, hasStats, hasStepByStep,
      hasComparisons, hasExpertQuotes, hasTableData,
      headingCount, wordCount, avgSentenceLength: Math.round(avgSentenceLength),
      uniqueEntityCount, hasStructuredData, hasMetaDescription,
      titleLength, hasCanonical, contentDepthScore, topicalRelevance,
    },
    strengths,
    weaknesses,
    category: geoScore >= 55 ? 'optimized' : 'needs-work',
    wordCount,
    contentPreview: text.slice(0, 200).replace(/[#*`]/g, '').trim(),
  }
}

// ─── Sitemap Fetcher ───────────────────────────────────────────────────────

async function fetchSitemapUrls(domain, overrideUrl) {
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '')

  if (overrideUrl) {
    try {
      const res = await fetch(overrideUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GEOBot/1.0)' },
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) {
        const xml  = await res.text()
        const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
        if (urls.length > 0) return urls.filter(u => u.startsWith('http')).slice(0, 500)
      }
    } catch { /* fall through */ }
  }

  const candidates = [
    `https://${cleanDomain}/sitemap.xml`,
    `https://${cleanDomain}/sitemap_index.xml`,
    `https://www.${cleanDomain}/sitemap.xml`,
    `https://${cleanDomain}/sitemap-0.xml`,
  ]

  for (const sitemapUrl of candidates) {
    try {
      const res = await fetch(sitemapUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GEOBot/1.0)' },
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) continue
      const xml = await res.text()
      if (!xml.includes('<url') && !xml.includes('<sitemap')) continue

      if (xml.includes('<sitemapindex')) {
        const subUrls   = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
        const allUrls   = []
        for (const sub of subUrls.slice(0, 5)) {
          try {
            const subRes = await fetch(sub, { signal: AbortSignal.timeout(6000) })
            if (!subRes.ok) continue
            const subXml  = await subRes.text()
            const pageUrls = [...subXml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
            allUrls.push(...pageUrls)
            if (allUrls.length >= 200) break
          } catch { continue }
        }
        return allUrls.filter(u => u.startsWith('http')).slice(0, 200)
      }

      const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
      return urls.filter(u => u.startsWith('http')).slice(0, 200)
    } catch { continue }
  }

  // robots.txt fallback
  try {
    const robotsRes = await fetch(`https://${cleanDomain}/robots.txt`, { signal: AbortSignal.timeout(5000) })
    if (robotsRes.ok) {
      const robots = await robotsRes.text()
      const match  = robots.match(/Sitemap:\s*(.+)/i)
      if (match) {
        const sRes = await fetch(match[1].trim(), { signal: AbortSignal.timeout(6000) })
        if (sRes.ok) {
          const xml  = await sRes.text()
          const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
          return urls.filter(u => u.startsWith('http')).slice(0, 200)
        }
      }
    }
  } catch { /* continue */ }

  return []
}

// ─── Route Handler ─────────────────────────────────────────────────────────

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const {
    domain,
    maxPages           = 50,
    sitemapUrlOverride = '',
    keys               = {},
    orgId              = null,
  } = req.body || {}

  const firecrawlKey = keys?.firecrawl || ''

  // Debug trace — always captured, returned alongside results
  const debug = {
    keyPrefix:        firecrawlKey ? firecrawlKey.slice(0, 8) + '…' : '(none)',
    keyLength:        firecrawlKey.length,
    domain,
    sitemapAttempts:  [],
    urlsFromSitemap:  0,
    urlsAfterFilter:  0,
    urlsSampled:      0,
    sampledUrls:      [],
    crawlLog:         [],
  }

  if (!domain)       return res.status(400).json({ error: 'domain is required', debug })
  if (!firecrawlKey) return res.status(400).json({ error: 'Firecrawl API key required. Add it in API Keys.', debug })

  // ── Instrumented sitemap fetcher ──────────────────────────────────────────
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '')

  const trySitemap = async (url) => {
    const entry = { url, status: null, urlsFound: 0, error: null, used: false }
    debug.sitemapAttempts.push(entry)
    try {
      const r = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GEOBot/1.0)' },
        signal: AbortSignal.timeout(8000),
      })
      entry.status = r.status
      if (!r.ok) return null
      const xml = await r.text()
      if (!xml.includes('<url') && !xml.includes('<sitemap')) { entry.error = 'No <url> or <sitemap> tags found'; return null }

      if (xml.includes('<sitemapindex')) {
        entry.type = 'index'
        const subUrls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
        const allUrls = []
        for (const sub of subUrls.slice(0, 5)) {
          try {
            const subR = await fetch(sub, { signal: AbortSignal.timeout(6000) })
            if (!subR.ok) continue
            const subXml   = await subR.text()
            const pageUrls = [...subXml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim())
            allUrls.push(...pageUrls)
            if (allUrls.length >= 200) break
          } catch { continue }
        }
        const filtered = allUrls.filter(u => u.startsWith('http')).slice(0, 200)
        entry.urlsFound = filtered.length; entry.used = true
        return filtered
      }

      const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gi)].map(m => m[1].trim()).filter(u => u.startsWith('http')).slice(0, 200)
      entry.urlsFound = urls.length; entry.type = 'sitemap'; entry.used = true
      return urls
    } catch (e) {
      entry.error = e.message; return null
    }
  }

  // Try override first, then candidates, then robots.txt fallback
  let urls = null
  if (sitemapUrlOverride) {
    urls = await trySitemap(sitemapUrlOverride)
  }
  if (!urls) {
    for (const candidate of [
      `https://${cleanDomain}/sitemap.xml`,
      `https://${cleanDomain}/sitemap_index.xml`,
      `https://www.${cleanDomain}/sitemap.xml`,
      `https://${cleanDomain}/sitemap-0.xml`,
    ]) {
      urls = await trySitemap(candidate)
      if (urls?.length) break
    }
  }
  if (!urls?.length) {
    // robots.txt fallback
    const robotsEntry = { url: `https://${cleanDomain}/robots.txt`, status: null, urlsFound: 0, error: null, type: 'robots' }
    debug.sitemapAttempts.push(robotsEntry)
    try {
      const r = await fetch(`https://${cleanDomain}/robots.txt`, { signal: AbortSignal.timeout(5000) })
      robotsEntry.status = r.status
      if (r.ok) {
        const txt   = await r.text()
        const match = txt.match(/Sitemap:\s*(.+)/i)
        if (match) {
          robotsEntry.sitemapRef = match[1].trim()
          urls = await trySitemap(match[1].trim())
        } else { robotsEntry.error = 'No Sitemap: directive found in robots.txt' }
      }
    } catch (e) { robotsEntry.error = e.message }
  }

  if (!urls?.length) {
    return res.status(404).json({
      error: 'No sitemap found. Make sure the domain has a sitemap.xml.',
      debug,
    })
  }

  debug.urlsFromSitemap = urls.length

  // Filter obvious non-content URLs
  const skipPattern = /\.(jpg|jpeg|png|gif|svg|webp|pdf|xml|json|css|js)$|\/(tag|category|page\/\d|author|feed|wp-json|cdn-cgi)\//i
  urls = urls.filter(u => !skipPattern.test(u))
  debug.urlsAfterFilter = urls.length

  // Sample up to maxPages
  const targetCount = Math.min(maxPages, urls.length)
  const sampled = urls.length <= targetCount ? urls : (() => {
    const sorted = [...urls].sort((a, b) => a.split('/').length - b.split('/').length)
    const step   = Math.floor(sorted.length / targetCount)
    return sorted.filter((_, i) => i % step === 0).slice(0, targetCount)
  })()

  debug.urlsSampled  = sampled.length
  debug.sampledUrls  = sampled

  // Batch crawl with Firecrawl (5 concurrent) — fully instrumented
  const results = []
  let idx = 0

  const crawlPage = async (url) => {
    const logEntry = { url, httpStatus: null, firecrawlSuccess: null, markdownLength: 0, title: '', skipped: false, skipReason: null, geoScore: null, error: null, responseTopLevel: null }
    debug.crawlLog.push(logEntry)
    try {
      const requestBody = { url, formats: ['markdown'], onlyMainContent: true, waitFor: 500 }
      const r = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${firecrawlKey}` },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(15000),
      })
      logEntry.httpStatus = r.status
      const rawText = await r.text()

      if (!r.ok) {
        logEntry.error = `HTTP ${r.status}: ${rawText.slice(0, 300)}`
        return
      }

      let data
      try { data = JSON.parse(rawText) } catch (e) { logEntry.error = `JSON parse failed: ${rawText.slice(0, 200)}`; return }

      // Capture top-level response shape (without potentially huge content)
      logEntry.firecrawlSuccess = data.success
      logEntry.responseTopLevel = Object.keys(data)
      if (data.data) logEntry.responseDataKeys = Object.keys(data.data)
      if (data.error) logEntry.firecrawlError = data.error
      if (!data.success) { logEntry.skipped = true; logEntry.skipReason = `success=false: ${data.error || JSON.stringify(data).slice(0, 200)}`; return }

      const markdown    = data.data?.markdown || data.data?.content || ''
      const title       = data.data?.metadata?.title || data.data?.title || ''
      const description = data.data?.metadata?.description || ''

      logEntry.markdownLength = markdown.length
      logEntry.title          = title
      logEntry.metadataKeys   = data.data?.metadata ? Object.keys(data.data.metadata) : []
      logEntry.contentPreview = markdown.slice(0, 150).replace(/\n/g, ' ')

      if (markdown.length < 50) {
        logEntry.skipped    = true
        logEntry.skipReason = `markdown too short (${markdown.length} chars < 50)`
        return
      }

      const scored        = scorePageContent(url, title, description, markdown, domain)
      logEntry.geoScore   = scored.geoScore
      results.push(scored)
    } catch (e) {
      logEntry.error = e.message
    }
  }

  const next = () => {
    if (idx >= sampled.length) return Promise.resolve()
    const url = sampled[idx++]
    return crawlPage(url).finally(next)
  }

  await Promise.allSettled(Array.from({ length: Math.min(5, sampled.length) }, () => next()))

  results.sort((a, b) => b.geoScore - a.geoScore)

  const optimized = results.filter(r => r.category === 'optimized').slice(0, 100)
  const needsWork  = results.filter(r => r.category === 'needs-work').sort((a, b) => a.geoScore - b.geoScore).slice(0, 100)
  const total      = results.length

  // Build response from current run
  const currentAvgScore = total > 0 ? Math.round(results.reduce((a, r) => a + r.geoScore, 0) / total) : 0
  const currentPayload = {
    domain,
    totalAnalyzed: total,
    totalUrls: urls.length,
    optimized,
    needsWork,
    avgScore: currentAvgScore,
    scoreDistribution: {
      excellent: results.filter(r => r.geoScore >= 75).length,
      good:      results.filter(r => r.geoScore >= 55 && r.geoScore < 75).length,
      fair:      results.filter(r => r.geoScore >= 35 && r.geoScore < 55).length,
      poor:      results.filter(r => r.geoScore < 35).length,
    },
    debug,
  }

  // When org-based: upsert pages then return full accumulated set from DB
  if (orgId && results.length > 0) {
    try {
      const db = getServerClient()
      if (db) {
        const pageRows = results.map(r => ({
          org_id:          orgId,
          url:             r.url,
          title:           r.title,
          geo_score:       r.geoScore,
          signals:         r.signals,
          strengths:       r.strengths,
          weaknesses:      r.weaknesses,
          category:        r.category,
          word_count:      r.wordCount,
          content_preview: r.contentPreview,
          audited_at:      new Date().toISOString(),
        }))
        await db.from('brand_geo_pages').upsert(pageRows, { onConflict: 'org_id,url' })

        // Query all accumulated pages for this org
        const { data: allPages } = await db
          .from('brand_geo_pages')
          .select('url, title, geo_score, signals, strengths, weaknesses, category, word_count, content_preview, audited_at')
          .eq('org_id', orgId)
          .order('geo_score', { ascending: false })

        if (allPages && allPages.length > 0) {
          const allOptimized = allPages.filter(p => p.category === 'optimized')
          const allNeedsWork = allPages.filter(p => p.category === 'needs-work').reverse()
          const allTotal     = allPages.length
          const allAvg       = Math.round(allPages.reduce((s, p) => s + p.geo_score, 0) / allTotal)
          const mapPage = p => ({
            url: p.url, title: p.title, geoScore: p.geo_score,
            signals: p.signals, strengths: p.strengths, weaknesses: p.weaknesses,
            category: p.category, wordCount: p.word_count, contentPreview: p.content_preview,
            auditedAt: p.audited_at,
          })
          return res.status(200).json({
            domain,
            totalAnalyzed: allTotal,
            totalUrls: urls.length,
            optimized: allOptimized.map(mapPage),
            needsWork: allNeedsWork.map(mapPage),
            avgScore: allAvg,
            scoreDistribution: {
              excellent: allPages.filter(p => p.geo_score >= 75).length,
              good:      allPages.filter(p => p.geo_score >= 55 && p.geo_score < 75).length,
              fair:      allPages.filter(p => p.geo_score >= 35 && p.geo_score < 55).length,
              poor:      allPages.filter(p => p.geo_score < 35).length,
            },
            debug,
          })
        }
      }
    } catch (_) {}
  }

  return res.status(200).json(currentPayload)
}
