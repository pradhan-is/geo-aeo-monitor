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

        {/* Company logo strip — inline with label, SVGs served locally */}
        <div className="border-t border-edge pt-7 pb-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <span className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 shrink-0">
              Experience from
            </span>
            <span className="text-ink-3 text-2xs shrink-0">—</span>
            {companies.map(company => (
              <a
                key={company.id}
                href={company.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                className="company-logo-item"
                title={`${company.name} · ${company.period}`}
                aria-label={`${company.name} on LinkedIn`}
              >
                <img
                  src={company.logo}
                  alt={company.name}
                  className="company-logo-img"
                />
              </a>
            ))}
          </div>
        </div>

      </div>

      <style jsx>{`
        .company-logo-img {
          height: 11px;
          width: auto;
          max-width: 80px;
          object-fit: contain;
          filter: grayscale(1) opacity(0.4);
          transition: filter 0.2s ease;
        }
        .company-logo-item:hover .company-logo-img {
          filter: grayscale(0) opacity(1);
        }
      `}</style>
    </section>
  )
}

export default Hero
