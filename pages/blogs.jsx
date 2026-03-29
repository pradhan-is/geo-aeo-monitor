import Head from 'next/head'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import Link from 'next/link'
import Fuse from 'fuse.js'
import BlogThumbnail from '../components/Blog/BlogThumbnail'
import CONFIG from '../components/Constants'
import AUTHORS from '../components/Authors'
import { useState, useMemo } from 'react'

const FUSE_OPTIONS = {
  keys: [
    { name: 'frontMatter.title',       weight: 5 },
    { name: 'frontMatter.tags',        weight: 3 },
    { name: 'frontMatter.description', weight: 2 },
    { name: 'frontMatter.category',    weight: 1.5 },
    { name: 'authorName',              weight: 1 },
    { name: 'frontMatter.keywords',    weight: 1 },
    { name: 'content',                 weight: 0.8 },
  ],
  threshold:        0.38,
  includeScore:     false,
  minMatchCharLength: 2,
  ignoreLocation:   true,
}

export default function BlogsPage({ posts }) {
  const [search, setSearch]               = useState('')
  const [activeCategory, setActiveCategory] = useState('')

  const fuse = useMemo(() => new Fuse(posts, FUSE_OPTIONS), [posts])

  const categories = useMemo(() => {
    const counts = {}
    posts.forEach(p => {
      const c = p.frontMatter.category
      if (c) counts[c] = (counts[c] || 0) + 1
    })
    return counts
  }, [posts])

  const filtered = useMemo(() => {
    const q = search.trim()
    let results = q ? fuse.search(q).map(r => r.item) : posts
    if (activeCategory) results = results.filter(p => p.frontMatter.category === activeCategory)
    return results
  }, [posts, search, activeCategory, fuse])

  return (
    <>
      <Head>
        <title>{CONFIG.BLOGS_PAGE?.META_TITLE || 'Blogs — Santosh Pradhan'}</title>
        <meta name="description" content={CONFIG.BLOGS_PAGE?.META_DESCRIPTION || 'MarTech insights and articles by Santosh Pradhan'} />
        <meta property="og:title" content={CONFIG.BLOGS_PAGE?.META_TITLE || 'Blogs — Santosh Pradhan'} />
        <meta property="og:description" content={CONFIG.BLOGS_PAGE?.META_DESCRIPTION || ''} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME} />
        <meta property="og:url" content={`${CONFIG.HOST_URL}/blogs`} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:image" content={`${CONFIG.HOST_URL}/img/profile.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Blogs — Santosh Pradhan, MarTech Solutions Architect, Munich" />

        {/* Twitter / X card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@ipradhansk" />
        <meta name="twitter:creator" content="@ipradhansk" />
        <meta name="twitter:title" content={CONFIG.BLOGS_PAGE?.META_TITLE || 'Blogs — Santosh Pradhan'} />
        <meta name="twitter:description" content={CONFIG.BLOGS_PAGE?.META_DESCRIPTION || 'MarTech insights and articles by Santosh Pradhan'} />
        <meta name="twitter:image" content={`${CONFIG.HOST_URL}/img/profile.png`} />

        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`${CONFIG.HOST_URL}/blogs`} />

        {/* Structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: CONFIG.HOST_URL },
              { '@type': 'ListItem', position: 2, name: 'Blogs', item: CONFIG.HOST_URL + '/blogs' },
            ],
          }) }}
        />
      </Head>

      {/* Page header */}
      <div className="py-14 border-b border-edge">
        <div className="container">
          <p className="section-label">Writing</p>
          <h1 className="text-3xl font-semibold text-ink mb-3">Blogs</h1>
          <p className="text-sm text-ink-2 max-w-lg leading-relaxed">
            MarTech insights, architecture thinking, and lessons from the intersection of data and marketing.
          </p>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-12 items-start">

          {/* Main content */}
          <div>
            {/* Search */}
            <div className="mb-6">
              <input
                type="search"
                className="w-full max-w-sm border border-edge-dark rounded-lg px-4 py-2.5 text-sm text-ink placeholder-ink-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition"
                placeholder="Search posts — title, tags, content…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search blog posts"
              />
            </div>

            {/* Category filter pills (mobile) */}
            {Object.keys(categories).length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8 lg:hidden">
                <button
                  className={`text-xs px-3 py-1 rounded-full border transition ${!activeCategory ? 'bg-accent text-white border-accent' : 'border-edge-dark text-ink-2 hover:border-ink'}`}
                  onClick={() => setActiveCategory('')}
                >All</button>
                {Object.entries(categories).map(([cat, count]) => (
                  <button
                    key={cat}
                    className={`text-xs px-3 py-1 rounded-full border transition ${activeCategory === cat ? 'bg-accent text-white border-accent' : 'border-edge-dark text-ink-2 hover:border-ink'}`}
                    onClick={() => setActiveCategory(activeCategory === cat ? '' : cat)}
                  >
                    {cat} ({count})
                  </button>
                ))}
              </div>
            )}

            {/* Active filter notice */}
            {(activeCategory || search) && (
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xs text-ink-2">
                  {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                  {activeCategory ? ` in "${activeCategory}"` : ''}
                  {search ? ` matching "${search}"` : ''}
                </span>
                <button
                  className="text-xs text-accent hover:underline"
                  onClick={() => { setSearch(''); setActiveCategory('') }}
                >
                  Clear
                </button>
              </div>
            )}

            {/* Posts list */}
            <div className="divide-y divide-edge">
              {filtered.length === 0 && (
                <p className="py-12 text-sm text-ink-3">No posts match your search.</p>
              )}
              {filtered.map((post, i) => {
                const author = AUTHORS[post.frontMatter.authorId]
                const { thumbnailUrl, thumbnailUrlAlt, category, title, description, date } = post.frontMatter
                return (
                  <Link href={`/blogs/${post.slug}`} passHref key={i}>
                    <a className="flex items-start gap-4 py-5 group">

                      {/* Thumbnail — inline SVG, always shown */}
                      <div className="shrink-0 w-28 h-20 sm:w-36 sm:h-24 rounded-md overflow-hidden transition-opacity duration-200 group-hover:opacity-80">
                        <BlogThumbnail category={category} slug={post.slug} />
                      </div>

                      {/* Content — fills remaining width */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between" style={{ minHeight: '5rem' }}>
                        <div>
                          {category && (
                            <span className="text-2xs font-bold uppercase tracking-[0.1em] text-accent">
                              {category}
                            </span>
                          )}
                          <h2 className="text-sm font-semibold text-ink leading-snug mt-0.5 mb-1.5 group-hover:text-accent transition-colors line-clamp-2">
                            {title}
                          </h2>
                          <p className="text-xs text-ink-2 leading-relaxed line-clamp-2 hidden sm:block">
                            {description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-ink-3 mt-2">
                          {author && <span>{author.name}</span>}
                          {author && date && <span>·</span>}
                          {date && <span>{date}</span>}
                        </div>
                      </div>

                    </a>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="hidden lg:block sticky top-20">
            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-4">Categories</p>
            <ul className="space-y-1">
              <li>
                <button
                  className={`text-sm w-full text-left py-1 transition-colors ${!activeCategory ? 'text-ink font-medium' : 'text-ink-2 hover:text-ink'}`}
                  onClick={() => setActiveCategory('')}
                >
                  All posts ({posts.length})
                </button>
              </li>
              {Object.entries(categories).map(([cat, count]) => (
                <li key={cat}>
                  <button
                    className={`text-sm w-full text-left py-1 transition-colors ${activeCategory === cat ? 'text-ink font-medium' : 'text-ink-2 hover:text-ink'}`}
                    onClick={() => setActiveCategory(activeCategory === cat ? '' : cat)}
                  >
                    {cat} <span className="text-ink-3">({count})</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </>
  )
}

/** Strip HTML/markdown for content snippet passed to Fuse */
function stripMarkup(str = '') {
  return str
    .replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/#{1,6}\s/g, '')
    .replace(/[*_~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

export const getStaticProps = async () => {
  const files = fs.readdirSync(path.join('posts'))
  const posts = files
    .filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
    .map(filename => {
      const raw = fs.readFileSync(path.join('posts', filename), 'utf-8')
      const { data: frontMatter, content } = matter(raw)
      const author = AUTHORS[frontMatter.authorId]
      return {
        frontMatter: {
          ...frontMatter,
          tags:     Array.isArray(frontMatter.tags) ? frontMatter.tags : (frontMatter.tags ? [frontMatter.tags] : []),
          keywords: frontMatter.metaKeywords || '',
        },
        slug:       filename.split('.')[0],
        authorName: author?.name || '',
        content:    stripMarkup(content).slice(0, 800),
      }
    })
    .sort((a, b) => new Date(b.frontMatter.date || 0) - new Date(a.frontMatter.date || 0))

  return { props: { posts } }
}
