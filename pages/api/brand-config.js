/**
 * Brand Config API
 *
 * GET  /api/brand-config?id=<uuid>   — load a saved config
 * POST /api/brand-config             — create or update a config
 *                                      body: { id?, brandName, brandDescription, geoGoals,
 *                                              monitoredDomains, searchTerms,
 *                                              monitoringPeriodDays, sitemapUrl, maxPages }
 *                                      returns { id }
 * DELETE /api/brand-config?id=<uuid> — delete a config and all its syncs/mentions
 *
 * All operations use the service role key (server-side only).
 * Returns 503 when Supabase env vars are not configured.
 */

import { getServerClient } from '../../lib/supabase-server'

export default async function handler(req, res) {
  const db = getServerClient()
  if (!db) {
    return res.status(503).json({ error: 'Supabase is not configured on this deployment.' })
  }

  // ── GET ──────────────────────────────────────────────────────────────────────
  if (req.method === 'GET') {
    const { id } = req.query
    if (!id) return res.status(400).json({ error: 'id is required' })

    const { data, error } = await db
      .from('brand_configs')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ error: 'Config not found' })
      return res.status(500).json({ error: error.message })
    }
    return res.status(200).json(data)
  }

  // ── POST (create or update) ───────────────────────────────────────────────────
  if (req.method === 'POST') {
    const {
      id,
      brandName,
      brandDescription = '',
      geoGoals = '',
      monitoredDomains = [],
      searchTerms = [],
      monitoringPeriodDays = 90,
      sitemapUrl = '',
      maxPages = 50,
    } = req.body || {}

    if (!brandName?.trim()) return res.status(400).json({ error: 'brandName is required' })

    const payload = {
      brand_name:             brandName.trim(),
      brand_description:      brandDescription,
      geo_goals:              geoGoals,
      monitored_domains:      Array.isArray(monitoredDomains) ? monitoredDomains : [],
      search_terms:           Array.isArray(searchTerms) ? searchTerms : [],
      monitoring_period_days: Math.min(Math.max(parseInt(monitoringPeriodDays, 10) || 90, 30), 90),
      sitemap_url:            sitemapUrl,
      max_pages:              parseInt(maxPages, 10) || 50,
    }

    // Update existing config if id is provided, otherwise insert
    if (id) {
      const { error } = await db
        .from('brand_configs')
        .update(payload)
        .eq('id', id)

      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json({ id })
    }

    const { data, error } = await db
      .from('brand_configs')
      .insert(payload)
      .select('id')
      .single()

    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json({ id: data.id })
  }

  // ── DELETE ───────────────────────────────────────────────────────────────────
  if (req.method === 'DELETE') {
    const { id } = req.query
    if (!id) return res.status(400).json({ error: 'id is required' })

    const { error } = await db
      .from('brand_configs')
      .delete()
      .eq('id', id)

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
