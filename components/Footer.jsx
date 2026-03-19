import Link from 'next/link'

const Footer = () => {
  const links = [
    { href: '/', label: 'Home' },
    { href: '/blogs', label: 'Blogs' },
    { href: '/applications', label: 'Applications' },
    { href: '/open-source-martech', label: 'Stack Builder' },
    { href: '/architecture', label: 'Architecture' },
    { href: '/technology', label: 'Technology' },
  ]

  return (
    <footer className="bg-surface-alt border-t border-edge mt-20">
      <div className="container py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <Link href="/">
              <a className="text-sm font-semibold tracking-tight text-ink">pradhan.is</a>
            </Link>
            <p className="mt-2 text-sm text-ink-2 leading-relaxed">
              Santosh Pradhan — MarTech Solutions Architect<br />
              Munich, Germany
            </p>
            <div className="flex gap-4 mt-4">
              <a
                href="https://www.linkedin.com/in/pradhan-is"
                target="_blank"
                rel="noreferrer noopener"
                className="text-xs text-ink-3 hover:text-accent transition-colors"
                aria-label="LinkedIn"
              >LinkedIn</a>
              <a
                href="https://www.twitter.com/ipradhansk"
                target="_blank"
                rel="noreferrer noopener"
                className="text-xs text-ink-3 hover:text-accent transition-colors"
                aria-label="Twitter"
              >Twitter</a>
              <a
                href="https://marketplace.visualstudio.com/publishers/pradhan"
                target="_blank"
                rel="noreferrer noopener"
                className="text-xs text-ink-3 hover:text-accent transition-colors"
                aria-label="VS Code Marketplace"
              >VS Marketplace</a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-4">Links</h4>
            <ul className="space-y-2">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>
                    <a className="text-sm text-ink-2 hover:text-ink transition-colors">{label}</a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-4">Contact</h4>
            <p className="text-sm text-ink-2 leading-relaxed">
              <a href="mailto:studio@pradhan.is" className="hover:text-accent transition-colors">
                studio@pradhan.is
              </a>
              <br />
              Munich, Bavaria, Germany
            </p>
          </div>
        </div>

        <div className="border-t border-edge mt-10 pt-6">
          <p className="text-xs text-ink-3">
            © {new Date().getFullYear()} Santosh Pradhan. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
