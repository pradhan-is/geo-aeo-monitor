/**
 * Supabase server-side client.
 * Uses the Secret key which bypasses Row Level Security.
 * NEVER import this file in browser code or pages/ — API routes only.
 *
 * Required env vars (set in AWS Amplify → App settings → Environment variables):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SECRET_KEY
 */
import { createClient } from '@supabase/supabase-js'

const supabaseUrl    = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseSecret = process.env.SUPABASE_SECRET_KEY

export function getServerClient() {
  if (!supabaseUrl || !supabaseSecret) return null
  return createClient(supabaseUrl, supabaseSecret, {
    auth: { persistSession: false },
  })
}
