/**
 * Temporary env debug endpoint — DELETE after use.
 * GET /api/debug-env
 */
import getConfig from 'next/config'

export default function handler(req, res) {
  const { serverRuntimeConfig = {} } = getConfig() || {}
  return res.status(200).json({
    NEXT_PUBLIC_SUPABASE_URL:             !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_SECRET_KEY_env:              !!process.env.SUPABASE_SECRET_KEY,
    SUPABASE_SECRET_KEY_runtime:          !!serverRuntimeConfig.SUPABASE_SECRET_KEY,
    NEXT_PUBLIC_SUPABASE_URL_value:       (process.env.NEXT_PUBLIC_SUPABASE_URL || '').slice(0, 30) || '(not set)',
  })
}
