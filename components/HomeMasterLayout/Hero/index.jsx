import { useState } from 'react'
import Link from 'next/link'
import CONFIG from '../../Constants'

const Hero = () => {
  const { HERO_EYEBROW, HERO_TAGLINE, HERO_BIO, HERO_CTA_PRIMARY, HERO_CTA_SECONDARY } = CONFIG.HOME_PAGE
  const companies = CONFIG.COMPANIES

  return (
    <section className="pt-16 pb-0 md:pt-24 border-b border-edge">
      <div className="container">

        {/* Eyebrow */}
        <p className="text-2xs font-bold uppercase tracking-[0.12em] text-accent mb-5">
          {HERO_EYEBROW}
        </p>

        {/* Tagline */}
        <h1 className="text-4xl md:text-5xl font-semibold text-ink leading-tight max-w-2xl mb-6">
          {HERO_TAGLINE.split('\n').map((line, i, arr) => (
            <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
          ))}
        </h1>

        {/* Bio */}
        <p className="text-base md:text-lg text-ink-2 leading-relaxed max-w-xl mb-8">
          {HERO_BIO}
        </p>

        {/* CTAs */}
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
        <div className="border-t border-edge pt-8 pb-10">
          <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-6">
            Experience from
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-6">
            {companies.map(company => (
              <LogoItem key={company.id} company={company} />
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}

const LogoItem = ({ company }) => {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="group flex items-center gap-0" title={`${company.name} · ${company.period}`}>
      {imgError ? (
        /* Fallback: styled text badge when logo fails to load */
        <span className="text-sm font-semibold text-ink-3 group-hover:text-ink-2 transition-colors duration-300 select-none">
          {company.shortName}
        </span>
      ) : (
        <img
          src={company.logo}
          alt={company.name}
          onError={() => setImgError(true)}
          className="h-6 w-auto max-w-[88px] object-contain"
          style={{
            filter: 'grayscale(1) opacity(0.4)',
            transition: 'filter 0.3s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.filter = 'grayscale(0) opacity(0.85)' }}
          onMouseLeave={e => { e.currentTarget.style.filter = 'grayscale(1) opacity(0.4)' }}
        />
      )}
    </div>
  )
}

export default Hero
