import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Fuse from 'fuse.js'
import CONFIG from './Constants'

const FUSE_OPTIONS = {
  keys: [
    { name: 'title',       weight: 5 },
    { name: 'tags',        weight: 3 },
    { name: 'description', weight: 2 },
    { name: 'category',    weight: 1.5 },
    { name: 'author',      weight: 1 },
    { name: 'keywords',    weight: 1 },
    { name: 'content',     weight: 0.8 },
  ],
  threshold:          0.38,
  includeScore:       false,
  minMatchCharLength: 2,
  ignoreLocation:     true,
}

function SearchModal({ onClose }) {
  const router      = useRouter()
  const inputRef    = useRef(null)
  const [query, setQuery]   = useState('')
  const [results, setResults] = useState([])
  const [fuse, setFuse]     = useState(null)
  const [loading, setLoading] = useState(true)

  // Load search index once
  useEffect(() => {
    fetch('/search-index.json')
      .then(r => r.json())
      .then(data => {
        setFuse(new Fuse(data, FUSE_OPTIONS))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Auto-focus input
  useEffect(() => { inputRef.current?.focus() }, [])

  // Esc to close
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent scroll on body while open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleQuery = useCallback(e => {
    const q = e.target.value
    setQuery(q)
    if (!fuse || !q.trim()) { setResults([]); return }
    setResults(fuse.search(q.trim()).slice(0, 8).map(r => r.item))
  }, [fuse])

  const navigate = useCallback(url => {
    onClose()
    router.push(url)
  }, [onClose, router])

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
      style={{ background: 'rgba(32,33,36,0.45)', backdropFilter: 'blur(2px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-xl bg-surface rounded-xl shadow-2xl border border-edge overflow-hidden">

        {/* Input row */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-edge">
          <svg className="shrink-0 text-ink-3" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="flex-1 bg-transparent text-sm text-ink placeholder-ink-3 outline-none"
            placeholder="Search posts, topics, tags…"
            value={query}
            onChange={handleQuery}
            aria-label="Site-wide search"
          />
          <button
            onClick={onClose}
            className="text-xs text-ink-3 hover:text-ink transition-colors shrink-0 px-1.5 py-0.5 border border-edge rounded"
            aria-label="Close search"
          >
            Esc
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto">
          {loading && (
            <p className="px-5 py-6 text-sm text-ink-3">Loading index…</p>
          )}
          {!loading && query && results.length === 0 && (
            <p className="px-5 py-6 text-sm text-ink-3">No results for &ldquo;{query}&rdquo;</p>
          )}
          {!loading && !query && (
            <p className="px-5 py-6 text-sm text-ink-3">Type to search across all posts and content.</p>
          )}
          {results.map((item, i) => (
            <button
              key={i}
              onClick={() => navigate(item.url)}
              className="w-full text-left px-5 py-4 border-b border-edge last:border-0 hover:bg-surface-alt transition-colors group"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  {item.category && (
                    <span className="text-2xs font-bold uppercase tracking-[0.1em] text-accent">
                      {item.category}
                    </span>
                  )}
                  <p className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate mt-0.5">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="text-xs text-ink-2 leading-relaxed mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                  {item.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.tags.slice(0, 3).map(t => (
                        <span key={t} className="text-2xs text-ink-3 bg-surface-alt border border-edge rounded px-1.5 py-0.5">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-ink-3 text-xs shrink-0 mt-0.5">↗</span>
              </div>
            </button>
          ))}
        </div>

        {/* Footer hint */}
        {results.length > 0 && (
          <div className="px-5 py-2.5 border-t border-edge flex items-center gap-2">
            <span className="text-2xs text-ink-3">{results.length} result{results.length !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </div>
  )
}

const Nav = () => {
  const router = useRouter()
  const [open, setOpen]         = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setOpen(false) }, [router.pathname])

  // Keyboard shortcut: Cmd/Ctrl+K
  useEffect(() => {
    const handler = e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(s => !s)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const links = [
    { href: '/blogs', label: 'Blogs' },
    { href: '/products', label: 'Products' },
    { href: '/stack-builder', label: 'Stack Builder' },
  ]

  const linkClass = (href) =>
    `text-sm transition-colors ${
      router.pathname.startsWith(href)
        ? 'text-ink font-semibold'
        : 'text-ink-2 hover:text-ink'
    }`

  return (
    <>
      <nav
        className={`sticky top-0 z-50 bg-surface transition-shadow ${
          scrolled ? 'shadow-sm border-b border-edge' : 'border-b border-edge'
        }`}
      >
        <div className="container flex items-center justify-between h-14">
          {/* Brand */}
          <Link href="/" passHref>
            <a className="text-sm font-semibold tracking-tight text-ink hover:text-accent transition-colors">
              {CONFIG.NAV_HEADER}
            </a>
          </Link>

          {/* Desktop links + search */}
          <div className="hidden md:flex items-center gap-8">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} passHref>
                <a className={linkClass(href)}>{label}</a>
              </Link>
            ))}
            <a
              className="text-sm text-accent hover:text-accent-dark transition-colors"
              href="https://www.linkedin.com/in/pradhan-is"
              target="_blank"
              rel="noreferrer noopener"
            >
              LinkedIn ↗
            </a>

            {/* Search button */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="flex items-center gap-2 text-sm text-ink-2 hover:text-ink transition-colors border border-edge rounded-lg px-3 py-1.5"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <span className="text-xs">Search</span>
              <kbd className="hidden lg:inline text-2xs text-ink-3 border border-edge rounded px-1 py-0.5 font-sans">⌘K</kbd>
            </button>
          </div>

          {/* Mobile: search icon + hamburger */}
          <div className="flex md:hidden items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="p-1.5 text-ink-2 hover:text-ink transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            <button
              className="flex flex-col gap-1.5 p-2"
              aria-label="Toggle menu"
              onClick={() => setOpen(!open)}
            >
              <span className={`block w-5 h-0.5 bg-ink transition-transform ${open ? 'translate-y-2 rotate-45' : ''}`} />
              <span className={`block w-5 h-0.5 bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`block w-5 h-0.5 bg-ink transition-transform ${open ? '-translate-y-2 -rotate-45' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden border-t border-edge bg-surface px-6 py-4 flex flex-col gap-4">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} passHref>
                <a className={linkClass(href)}>{label}</a>
              </Link>
            ))}
            <a
              className="text-sm text-accent"
              href="https://www.linkedin.com/in/pradhan-is"
              target="_blank"
              rel="noreferrer noopener"
            >
              LinkedIn ↗
            </a>
          </div>
        )}
      </nav>

      {/* Search modal */}
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  )
}

export default Nav
