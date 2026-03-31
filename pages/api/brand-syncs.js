/**
 * Brand Syncs API
 *
 * GET /api/brand-syncs?configId=<uuid>&limit=1
 *   Returns the most recent sync(s) for a config, including all their mentions.
 *   Use limit=1 to restore the last session's data on page load.
 *
 * Returns 503 when Supabase env vars are not configured.
 */

import { getServerClient } from '../../lib/supabase-server'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const db = getServerClient()
  if (!db) {
    return res.status(503).json({ error: 'Supabase is not configured on this deployment.' })
  }

  const { configId, limit = '1' } = req.query
  if (!configId) return res.status(400).json({ error: 'configId is required' })

  const maxRows = Math.min(parseInt(limit, 10) || 1, 10)

  // Fetch the most recent sync records
  const { data: syncs, error: syncErr } = await db
    .from('brand_syncs')
    .select('*')
    .eq('config_id', configId)
    .order('synced_at', { ascending: false })
    .limit(maxRows)

  if (syncErr) return res.status(500).json({ error: syncErr.message })
  if (!syncs.length) return res.status(200).json({ syncs: [], mentions: [], analytics: null })

  // Fetch all mentions for these sync IDs
  const syncIds = syncs.map(s => s.id)
  const { data: mentions, error: mentErr } = await db
    .from('brand_mentions')
    .select('*')
    .eq('config_id', configId)
    .in('sync_id', syncIds)
    .order('published_at', { ascending: false })

  if (mentErr) return res.status(500).json({ error: mentErr.message })

  // Return latest sync's analytics + all mentions for convenience
  return res.status(200).json({
    syncs,
    mentions:   mentions || [],
    analytics:  syncs[0]?.analytics || null,
    periodDays: syncs[0]?.period_days || 90,
    syncedAt:   syncs[0]?.synced_at || null,
  })
}
