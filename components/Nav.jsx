import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import CONFIG from './Constants'

const Nav = () => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setOpen(false) }, [router.pathname])

  const links = [
    { href: '/blogs', label: 'Blogs' },
    { href: '/applications', label: 'Applications' },
    { href: '/open-source-martech', label: 'Stack Builder' },
  ]

  const linkClass = (href) =>
    `text-sm transition-colors ${
      router.pathname.startsWith(href)
        ? 'text-ink font-semibold'
        : 'text-ink-2 hover:text-ink'
    }`

  return (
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

        {/* Desktop links */}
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
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          <span className={`block w-5 h-0.5 bg-ink transition-transform ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`block w-5 h-0.5 bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-ink transition-transform ${open ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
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
  )
}

export default Nav
