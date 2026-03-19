import Link from 'next/link'
import CONFIG from '../../Constants'

const Hero = () => {
  const { HERO_EYEBROW, HERO_NAME, HERO_BIO, HERO_CTA_PRIMARY, HERO_CTA_SECONDARY } = CONFIG.HOME_PAGE

  return (
    <section id="hero" className="hero">
      <div className="container">
        <div className="hero-content">
          <p className="hero-eyebrow">{HERO_EYEBROW}</p>
          <h1 className="hero-name">{HERO_NAME}</h1>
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
            <span className="hero-stat">14+ years</span>
            <span className="hero-stat-sep">·</span>
            <span className="hero-stat">15+ Salesforce certs</span>
            <span className="hero-stat-sep">·</span>
            <span className="hero-stat">Adobe &amp; Salesforce</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
