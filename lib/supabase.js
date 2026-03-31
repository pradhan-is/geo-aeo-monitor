/**
 * Supabase browser client.
 * Uses the Publishable key — safe to expose to the browser.
 * Access is governed by Row Level Security policies defined in supabase/schema.sql.
 *
 * Required env vars (set in AWS Amplify → App settings → Environment variables):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 */
import { createClient } from '@supabase/supabase-js'

const supabaseUrl        = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabasePublishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishable) {
  if (typeof window !== 'undefined') {
    console.warn('[supabase] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not set.')
  }
}

export const supabase = (supabaseUrl && supabasePublishable)
  ? createClient(supabaseUrl, supabasePublishable)
  : null
