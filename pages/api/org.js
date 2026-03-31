/**
 * Organization API
 *
 * POST   /api/org           — create a new organisation
 *   body: { name }
 *   returns: { id, name, secretKey, settings, createdAt }
 *
 * GET    /api/org?secret=<key>  — fetch org + settings by secret key
 *   returns: { id, name, secretKey, settings, updatedAt }
 *
 * PUT    /api/org           — sync (replace) settings for an org
 *   body: { secret, settings }   (settings is the full JSONB bag)
 *   returns: { ok, updatedAt }
 *
 * All ops use the Supabase Secret key (server-only).
 * Returns 503 when Supabase env vars are not configured.
 * Secret key format: bmi_<32 url-safe base64 chars>
 */

import crypto             from 'crypto'
import { getServerClient } from '../../lib/supabase-server'

function generateSecretKey() {
  // 24 random bytes → 32 base64url chars → prefix with "bmi_"
  return 'bmi_' + crypto.randomBytes(24).toString('base64url')
}

export default async function handler(req, res) {
  const db = getServerClient()
  if (!db) {
    return res.status(503).json({ error: 'Supabase is not configured on this deployment.' })
  }

  // ── POST — create organisation ────────────────────────────────────────────
  if (req.method === 'POST') {
    const { name } = req.body || {}
    if (!name?.trim()) return res.status(400).json({ error: 'name is required' })

    const secretKey = generateSecretKey()

    const { data, error } = await db
      .from('organizations')
      .insert({
        name:       name.trim(),
        secret_key: secretKey,
        settings:   { version: 1 },
      })
      .select('id, name, secret_key, settings, created_at')
      .single()

    if (error) {
      // Duplicate name → 23505 unique violation
      if (error.code === '23505') {
        return res.status(409).json({ error: 'An organisation with this name already exists.' })
      }
      return res.status(500).json({ error: error.message })
    }

    return res.status(201).json({
      id:        data.id,
      name:      data.name,
      secretKey: data.secret_key,
      settings:  data.settings,
      createdAt: data.created_at,
    })
  }

  // ── GET — fetch by secret key ─────────────────────────────────────────────
  if (req.method === 'GET') {
    const { secret } = req.query
    if (!secret) return res.status(400).json({ error: 'secret query param is required' })

    const { data, error } = await db
      .from('organizations')
      .select('id, name, secret_key, settings, updated_at')
      .eq('secret_key', secret)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ error: 'Organisation not found.' })
      return res.status(500).json({ error: error.message })
    }

    return res.status(200).json({
      id:        data.id,
      name:      data.name,
      secretKey: data.secret_key,
      settings:  data.settings,
      updatedAt: data.updated_at,
    })
  }

  // ── PUT — sync settings ───────────────────────────────────────────────────
  if (req.method === 'PUT') {
    const { secret, settings } = req.body || {}
    if (!secret)   return res.status(400).json({ error: 'secret is required' })
    if (!settings) return res.status(400).json({ error: 'settings is required' })

    // Ensure version field is always present
    const payload = Object.assign({}, settings, { version: settings.version || 1 })

    const { data, error } = await db
      .from('organizations')
      .update({ settings: payload })
      .eq('secret_key', secret)
      .select('id, updated_at')
      .single()

    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ error: 'Organisation not found.' })
      return res.status(500).json({ error: error.message })
    }

    return res.status(200).json({ ok: true, updatedAt: data.updated_at })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
