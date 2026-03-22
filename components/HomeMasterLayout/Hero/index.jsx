import { useRef } from 'react'
import Link from 'next/link'
import CONFIG from '../../Constants'
import WaveBackground from './WaveBackground'

const Hero = () => {
  const { HERO_EYEBROW, HERO_TAGLINE, HERO_BIO, HERO_CTA_PRIMARY, HERO_CTA_SECONDARY } = CONFIG.HOME_PAGE
  const companies  = CONFIG.COMPANIES
  const sectionRef = useRef(null)

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-edge"
    >
      {/* Full-width wave canvas — sits behind all content */}
      <WaveBackground sectionRef={sectionRef} />

      <div className="container relative z-10 pt-16 pb-14 md:pt-24 md:pb-20">

        <p className="text-2xs font-bold uppercase tracking-[0.12em] text-accent mb-5">
          {HERO_EYEBROW}
        </p>

        <h1 className="text-4xl md:text-5xl font-semibold text-ink leading-tight max-w-2xl mb-6">
          {HERO_TAGLINE.split('\n').map((line, i, arr) => (
            <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
          ))}
        </h1>

        <p className="text-base md:text-lg text-ink-2 leading-relaxed max-w-xl mb-6">
          {HERO_BIO}
        </p>

        {/* Answer block — outcome signals for AI citation + human scanning */}
        <dl className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
          {[
            { dt: 'CDP implementation', dd: 'Production-ready in 90 days. Hightouch + Databricks, GDPR-compliant.' },
            { dt: 'Stack audit', dd: 'Full inventory, gap analysis & modernisation roadmap. Board-ready output.' },
            { dt: 'Location', dd: 'Munich, Germany. Remote advisory across Europe. On-site workshops in DACH.' },
          ].map(({ dt, dd }) => (
            <div key={dt} className="border border-edge rounded-lg px-3.5 py-3 bg-surface">
              <dt className="text-2xs font-bold uppercase tracking-[0.08em] text-accent mb-1">{dt}</dt>
              <dd className="text-xs text-ink-2 leading-relaxed">{dd}</dd>
            </div>
          ))}
        </dl>

        {/* Company strip — above CTAs: trust intercept before the ask */}
        <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 shrink-0">
            Experience from
          </span>
          {companies.map((company, i) => (
            <span key={company.id} className="flex items-center gap-3">
              {i > 0 && <span className="text-edge-dark text-xs">·</span>}
              <a
                href={company.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                title={company.period}
                className="text-xs font-semibold text-ink-3 hover:text-ink tracking-wide transition-colors"
              >
                {company.name}
              </a>
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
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

      </div>
    </section>
  )
}

export default Hero
