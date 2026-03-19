import Link from 'next/link'
import CONFIG from '../../Constants'

const Hero = () => {
  const { HERO_EYEBROW, HERO_TAGLINE, HERO_BIO, HERO_CTA_PRIMARY, HERO_CTA_SECONDARY, HERO_STATS } = CONFIG.HOME_PAGE

  return (
    <section className="py-20 md:py-28 border-b border-edge">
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
        <div className="flex flex-wrap gap-3 mb-10">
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
        <div className="flex flex-wrap items-center gap-2">
          {HERO_STATS.map((stat, i) => (
            <span key={stat} className="flex items-center gap-2">
              <span className="text-xs text-ink-2">{stat}</span>
              {i < HERO_STATS.length - 1 && (
                <span className="text-edge-dark">·</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero
