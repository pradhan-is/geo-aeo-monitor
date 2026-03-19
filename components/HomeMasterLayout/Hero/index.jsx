import Link from 'next/link'
import CONFIG from '../../Constants'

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

        {/* Company strip */}
        <div className="border-t border-edge pt-6 pb-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 shrink-0">
            Experience from
          </span>
          {companies.map((company, i) => (
            <span key={company.id} className="flex items-center gap-6">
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

      </div>
    </section>
  )
}

export default Hero
