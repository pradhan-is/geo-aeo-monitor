import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import CONFIG from '../components/Constants'

const GLITCHES = [
  'GET /this-page HTTP/1.1 → 404 Not Found',
  'SELECT * FROM pages WHERE slug = ? → 0 rows',
  'identity_resolution: no profile matched',
  'activation_pipeline: destination unreachable',
  'segment.track("page_not_found", { url: window.location })',
  'CDP lookup: unknown customer journey node',
  'orchestration_engine: step timed out — path undefined',
  'data_flow: null → sink unreachable',
]

function GlitchLine() {
  const [line, setLine] = useState('')
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const pick = GLITCHES[Math.floor(Math.random() * GLITCHES.length)]
    let i = 0
    const interval = setInterval(() => {
      setLine(pick.slice(0, i + 1))
      i++
      if (i >= pick.length) clearInterval(interval)
    }, 28)
    return () => clearInterval(interval)
  }, [idx])

  // cycle every 4 seconds
  useEffect(() => {
    const t = setInterval(() => setIdx(p => p + 1), 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <span className="font-mono text-accent">
      {line}<span className="animate-pulse">▎</span>
    </span>
  )
}

export default function NotFound({ recentPosts, products }) {
  return (
    <>
      {/* Hero */}
      <div className="border-b border-edge py-20">
        <div className="container max-w-2xl">
          <p className="text-2xs font-bold uppercase tracking-[0.12em] text-accent mb-5">
            Error · 404
          </p>

          <h1 className="text-5xl font-semibold text-ink mb-4 leading-tight">
            Page not found.
          </h1>

          <p className="text-base text-ink-2 leading-relaxed mb-8 max-w-lg">
            The URL you followed doesn&apos;t resolve to anything in this stack.
            Maybe it was removed, renamed, or never deployed.
          </p>

          {/* Terminal line */}
          <div className="bg-surface-alt border border-edge rounded-lg px-5 py-3.5 mb-10 font-mono text-xs text-ink-3 overflow-x-auto whitespace-nowrap">
            <span className="text-ink-3 mr-2 select-none">$</span>
            <GlitchLine />
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/" passHref>
              <a className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-accent-dark transition-colors">
                Back to home →
              </a>
            </Link>
            <Link href="/blogs" passHref>
              <a className="inline-flex items-center gap-2 border border-edge-dark text-sm font-medium text-ink-2 px-5 py-2.5 rounded-lg hover:border-ink hover:text-ink transition-colors">
                Read the blog
              </a>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent posts */}
      {recentPosts.length > 0 && (
        <div className="border-b border-edge py-14">
          <div className="container">
            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-6">
              Recent writing
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentPosts.map(post => (
                <Link href={`/blogs/${post.slug}`} passHref key={post.slug}>
                  <a className="group block border border-edge rounded-lg p-5 hover:border-edge-dark hover:shadow-card-hover transition-all">
                    {post.category && (
                      <span className="text-2xs font-bold uppercase tracking-[0.1em] text-accent">
                        {post.category}
                      </span>
                    )}
                    <h2 className="text-sm font-semibold text-ink mt-1 mb-2 leading-snug group-hover:text-accent transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-xs text-ink-2 leading-relaxed line-clamp-2">
                      {post.description}
                    </p>
                    {post.date && (
                      <p className="text-xs text-ink-3 mt-3">{post.date}</p>
                    )}
                  </a>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products */}
      {products.length > 0 && (
        <div className="py-14">
          <div className="container">
            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-6">
              Products &amp; tools
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl">
              {products.map(app => (
                <a
                  key={app.id}
                  href={app.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block border border-edge rounded-lg p-5 hover:border-edge-dark hover:shadow-card-hover transition-all"
                >
                  <span className="text-2xs font-bold uppercase tracking-[0.1em] text-accent">
                    {app.category}
                  </span>
                  <h3 className="text-sm font-semibold text-ink mt-1 mb-1.5 group-hover:text-accent transition-colors">
                    {app.service}
                  </h3>
                  <p className="text-xs text-ink-2 leading-relaxed line-clamp-2">
                    {app.desciption}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export async function getStaticProps() {
  const dir = path.join(process.cwd(), 'posts')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))

  const recentPosts = files
    .map(filename => {
      const raw = fs.readFileSync(path.join(dir, filename), 'utf-8')
      const { data } = matter(raw)
      return {
        slug:        filename.replace(/\.(mdx|md)$/, ''),
        title:       data.title       || '',
        description: data.description || '',
        category:    data.category    || '',
        date:        data.date        || '',
      }
    })
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 6)

  const products = CONFIG.STATIC_CONTENT.en.FRAMEWORKS_LIST || []

  return { props: { recentPosts, products } }
}
