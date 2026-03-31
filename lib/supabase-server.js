/**
 * Supabase server-side client.
 * Uses the Secret key which bypasses Row Level Security.
 * NEVER import this file in browser code or pages/ — API routes only.
 *
 * Required env vars (set in AWS Amplify → App settings → Environment variables):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SECRET_KEY
 *
 * SUPABASE_SECRET_KEY is read via serverRuntimeConfig to ensure it is available
 * in the Lambda runtime on AWS Amplify (plain process.env is unreliable there
 * for non-NEXT_PUBLIC_ vars).
 */
import { createClient } from '@supabase/supabase-js'
import getConfig        from 'next/config'

export function getServerClient() {
  const { serverRuntimeConfig = {} } = getConfig() || {}
  const supabaseUrl    = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseSecret = serverRuntimeConfig.SUPABASE_SECRET_KEY || process.env.SUPABASE_SECRET_KEY
  if (!supabaseUrl || !supabaseSecret) return null
  return createClient(supabaseUrl, supabaseSecret, {
    auth: { persistSession: false },
  })
}
