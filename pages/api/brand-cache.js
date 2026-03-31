/**
 * Brand Cache API
 *
 * GET  /api/brand-cache?orgId=<uuid>&types=mentions,geo,probes,serp
 *   Returns cached data for the requested types.
 *   - mentions : TTL-based (brand_cache table, 6h TTL)
 *   - geo      : always-current from brand_geo_pages (latest score per URL)
 *   - probes   : latest run + 90-day trend from brand_probe_runs
 *   - serp     : latest run + 90-day trend from brand_serp_runs
 *   null means no data stored yet.
 *
 * PUT  /api/brand-cache
 *   body: { orgId, type, payload, cacheKey? }
 *   Upserts a cache entry. Used for 'mentions' type; other types are
 *   written directly by their API routes into specialized tables.
 *   Returns { ok: true, expiresAt }
 *
 * All ops use the Supabase Secret key. Returns 503 if Supabase is not configured.
 */

import { getServerClient } from '../../lib/supabase-server'
import { expiresAt }       from '../../lib/cache-ttl'

const VALID_TYPES = new Set(['mentions', 'geo', 'probes', 'serp'])

function mapGeoPage(p) {
  return {
    url:            p.url,
    title:          p.title,
    geoScore:       p.geo_score,
    signals:        p.signals,
    strengths:      p.strengths,
    weaknesses:     p.weaknesses,
    category:       p.category,
    wordCount:      p.word_count,
    contentPreview: p.content_preview,
    auditedAt:      p.audited_at,
  }
}

export default async function handler(req, res) {
  const db = getServerClient()
  if (!db) return res.status(503).json({ error: 'Supabase is not configured.' })

  // ── GET ───────────────────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const { orgId, types = '' } = req.query
    if (!orgId) return res.status(400).json({ error: 'orgId is required' })

    const requested = types.split(',').map(t => t.trim()).filter(t => VALID_TYPES.has(t))
    if (!requested.length) return res.status(400).json({ error: 'types must include at least one of: mentions, geo, probes, serp' })

    const result = {}
    requested.forEach(t => { result[t] = null })

    // ── mentions: TTL-based brand_cache ───────────────────────────────────
    if (requested.includes('mentions')) {
      const now = new Date().toISOString()
      const { data } = await db
        .from('brand_cache')
        .select('payload, fetched_at')
        .eq('org_id', orgId)
        .eq('result_type', 'mentions')
        .eq('cache_key', 'default')
        .gt('expires_at', now)
        .maybeSingle()
      if (data) result['mentions'] = { ...data.payload, _cachedAt: data.fetched_at }
    }

    // ── geo: always-current from brand_geo_pages ──────────────────────────
    if (requested.includes('geo')) {
      const { data: pages } = await db
        .from('brand_geo_pages')
        .select('url, title, geo_score, signals, strengths, weaknesses, category, word_count, content_preview, audited_at')
        .eq('org_id', orgId)
        .order('geo_score', { ascending: false })

      if (pages && pages.length > 0) {
        const optimized = pages.filter(p => p.category === 'optimized')
        const needsWork = pages.filter(p => p.category === 'needs-work').reverse()
        const total     = pages.length
        const avgScore  = Math.round(pages.reduce((s, p) => s + p.geo_score, 0) / total)
        result['geo'] = {
          totalAnalyzed: total,
          optimized:     optimized.map(p => mapGeoPage(p)),
          needsWork:     needsWork.map(p => mapGeoPage(p)),
          avgScore,
          scoreDistribution: {
            excellent: pages.filter(p => p.geo_score >= 75).length,
            good:      pages.filter(p => p.geo_score >= 55 && p.geo_score < 75).length,
            fair:      pages.filter(p => p.geo_score >= 35 && p.geo_score < 55).length,
            poor:      pages.filter(p => p.geo_score < 35).length,
          },
          _cachedAt: pages[0].audited_at,
        }
      }
    }

    // ── probes: latest run + 90-day citation-rate trend ───────────────────
    if (requested.includes('probes')) {
      const { data: runs } = await db
        .from('brand_probe_runs')
        .select('run_date, results, cited_count, total_count, citation_rate, brand_name, created_at')
        .eq('org_id', orgId)
        .order('run_date', { ascending: false })
        .limit(90)

      if (runs && runs.length > 0) {
        const latest = runs[0]
        const trend  = runs.slice().reverse().map(r => ({
          run_date:      r.run_date,
          cited_count:   r.cited_count,
          total_count:   r.total_count,
          citation_rate: r.citation_rate,
        }))
        result['probes'] = {
          results:   latest.results,
          brandName: latest.brand_name,
          runAt:     latest.created_at,
          trend,
          _cachedAt: latest.created_at,
        }
      }
    }

    // ── serp: latest run + 90-day mention/AI-overview trend ───────────────
    if (requested.includes('serp')) {
      const { data: runs } = await db
        .from('brand_serp_runs')
        .select('run_date, terms, mention_count, ai_overview_count, search_terms, created_at')
        .eq('org_id', orgId)
        .order('run_date', { ascending: false })
        .limit(90)

      if (runs && runs.length > 0) {
        const latest = runs[0]
        const trend  = runs.slice().reverse().map(r => ({
          run_date:          r.run_date,
          mention_count:     r.mention_count,
          ai_overview_count: r.ai_overview_count,
        }))
        result['serp'] = {
          terms:       latest.terms,
          searchTerms: latest.search_terms,
          fetchedAt:   latest.created_at,
          trend,
          _cachedAt:   latest.created_at,
        }
      }
    }

    return res.status(200).json(result)
  }

  // ── PUT ───────────────────────────────────────────────────────────────────
  if (req.method === 'PUT') {
    const { orgId, type, payload, cacheKey = 'default' } = req.body || {}

    if (!orgId)              return res.status(400).json({ error: 'orgId is required' })
    if (!type || !VALID_TYPES.has(type)) return res.status(400).json({ error: 'type must be one of: mentions, geo, probes, serp' })
    if (!payload)            return res.status(400).json({ error: 'payload is required' })

    const exp = expiresAt(type)

    const { error } = await db
      .from('brand_cache')
      .upsert({
        org_id:      orgId,
        result_type: type,
        cache_key:   cacheKey,
        payload,
        fetched_at:  new Date().toISOString(),
        expires_at:  exp.toISOString(),
      }, { onConflict: 'org_id,result_type,cache_key' })

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ ok: true, expiresAt: exp.toISOString() })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
