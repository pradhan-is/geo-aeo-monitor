import Link from 'next/link'
import CONFIG from '../../Constants'
import { ZeissLogo, SixtLogo, DeloitteLogo, BmcLogo, TcsLogo } from '../../CompanyLogos'

/* Map company id → inline SVG component + brand colour for hover */
const LOGO_MAP = {
  zeiss:    { Component: ZeissLogo,    color: '#005DAA' },
  sixt:     { Component: SixtLogo,     color: '#FF5F00' },
  bmc:      { Component: BmcLogo,      color: '#FE5000' },
  deloitte: { Component: DeloitteLogo, color: '#1A1A1A' },
  tcs:      { Component: TcsLogo,      color: '#00A4E4' },
}

const Hero = () => {
  const { HERO_EYEBROW, HERO_TAGLINE, HERO_BIO, HERO_CTA_PRIMARY, HERO_CTA_SECONDARY } = CONFIG.HOME_PAGE
  const companies = CONFIG.COMPANIES

  return (
    <section className="pt-16 pb-0 md:pt-24 border-b border-edge">
      <div className="container">

        <p className="text-2xs font-bold uppercase tracking-[0.12em] text-accent mb-5">
          {HERO_EYEBROW}
        </p>

        <h1 className="text-4xl md:text-5xl font-semibold text-ink leading-tight max-w-2xl mb-6">
          {HERO_TAGLINE.split('\n').map((line, i, arr) => (
            <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
          ))}
        </h1>

        <p className="text-base md:text-lg text-ink-2 leading-relaxed max-w-xl mb-8">
          {HERO_BIO}
        </p>

        <div className="flex flex-wrap gap-3 mb-14">
          <Link href="/blogs">
            <a className="inline-flex items-center gap-2 bg-accent text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-accent-dark transition-colors">
              {HERO_CTA_PRIMARY} →
            </a>
          </Link>
          <a
            href={`mailto:${HERO_CTA_SECONDARY}`}
            className="inline-flex items-center gap-2 border border-edge-dark text-sm font-medium text-ink-2 px-5 py-2.5 rounded-lg hover:border-ink hover:text-ink transition-colors"
          >
            {HERO_CTA_SECONDARY}
          </a>
        </div>

        {/* Company logo strip */}
        <div className="border-t border-edge pt-7 pb-10">
          <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-5">
            Experience from
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            {companies.map(company => {
              const entry = LOGO_MAP[company.id]
              if (!entry) return null
              const { Component, color } = entry
              return (
                <a
                  key={company.id}
                  href={company.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${company.name} on LinkedIn`}
                  title={`${company.name} · ${company.period}`}
                  className="company-logo-link"
                  style={{ '--brand': color }}
                >
                  <Component className="company-logo-svg" />
                </a>
              )
            })}
          </div>
        </div>

      </div>

      <style jsx>{`
        .company-logo-svg {
          height: 22px;
          width: auto;
          color: #b0b8c1;
          transition: color 0.2s ease;
          display: block;
        }
        .company-logo-link:hover .company-logo-svg {
          color: var(--brand);
        }
      `}</style>
    </section>
  )
}

export default Hero
