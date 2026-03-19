import Link from 'next/link'
import CONFIG from '../../Constants'

const Hero = () => {
  const { HERO_EYEBROW, HERO_TAGLINE, HERO_BIO, HERO_CTA_PRIMARY, HERO_CTA_SECONDARY, HERO_STATS } = CONFIG.HOME_PAGE

  return (
    <section id="hero" className="hero">
      <div className="container">
        <div className="hero-content">
          <p className="hero-eyebrow">{HERO_EYEBROW}</p>
          <h1 className="hero-name">
            {HERO_TAGLINE.split('\n').map((line, i) => (
              <span key={i}>{line}{i < HERO_TAGLINE.split('\n').length - 1 && <br />}</span>
            ))}
          </h1>
          <p className="hero-bio">{HERO_BIO}</p>
          <div className="hero-actions">
            <Link href="/about">
              <a className="hero-btn-primary">{HERO_CTA_PRIMARY} →</a>
            </Link>
            <a href={`mailto:${HERO_CTA_SECONDARY}`} className="hero-btn-secondary">
              {HERO_CTA_SECONDARY}
            </a>
          </div>
          <div className="hero-stats">
            {HERO_STATS.map((stat, i) => (
              <>
                <span key={stat} className="hero-stat">{stat}</span>
                {i < HERO_STATS.length - 1 && <span key={`sep-${i}`} className="hero-stat-sep">·</span>}
              </>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
