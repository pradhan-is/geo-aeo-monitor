/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
