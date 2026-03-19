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
    ]
  },
}

module.exports = nextConfig
