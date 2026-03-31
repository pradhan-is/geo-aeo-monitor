/**
 * Temporary env debug endpoint — DELETE after use.
 * GET /api/debug-env
 * Returns which Supabase env vars are present (never exposes values).
 */
export default function handler(req, res) {
  return res.status(200).json({
    NEXT_PUBLIC_SUPABASE_URL:             !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_SECRET_KEY:                  !!process.env.SUPABASE_SECRET_KEY,
    NEXT_PUBLIC_SUPABASE_URL_value:       (process.env.NEXT_PUBLIC_SUPABASE_URL || '').slice(0, 30) || '(not set)',
  })
}
