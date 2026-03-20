/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/about',
        destination: '/blogs',
        permanent: true,
      },
      {
        source: '/about/:slug',
        destination: '/blogs/:slug',
        permanent: true,
      },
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
