/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Server-only env vars — available in API routes via getConfig().serverRuntimeConfig
  // Required because AWS Amplify does not inject non-NEXT_PUBLIC_ vars into the Lambda runtime.
  serverRuntimeConfig: {
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  },
  async redirects() {
    return [
      {
        source: '/applications',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/open-source-martech',
        destination: '/stack-builder',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
