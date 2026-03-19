import CONFIG from '../Constants'

const About = () => {
  const { INTRO, CURRENT, EXPERTISE, EXPLORING, OPEN_FOR, STATS } = CONFIG.ABOUT

  return (
    <section id="about" className="about">
      <div className="container">
        <p className="section-label">About</p>
        <h2 className="section-title" style={{ maxWidth: '640px' }}>
          Working at the intersection of marketing, data, and technology — for 14 years.
        </h2>

        <div className="row gx-5 mt-4">
          <div className="col-lg-7">
            <p className="about-lead">{INTRO}</p>

            <p style={{ color: 'var(--color-text-2)', lineHeight: 1.75, marginBottom: '1.5rem' }}>
              {CURRENT}
            </p>

            <p className="about-section-label">Areas of deep expertise</p>
            <ul className="about-list">
              {EXPERTISE.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <p style={{ color: 'var(--color-text-2)', lineHeight: 1.75, fontSize: '0.95rem' }}>
              {EXPLORING}
            </p>
          </div>

          <div className="col-lg-5 mt-5 mt-lg-0">
            <div className="about-sidebar">
              <p className="about-sidebar-label">Open for conversations on</p>
              <div className="about-topics">
                {OPEN_FOR.map(topic => (
                  <div key={topic} className="about-topic-row">
                    <span className="about-topic-arrow">→</span>
                    {topic}
                  </div>
                ))}
              </div>

              <div className="about-stats">
                {STATS.map(s => (
                  <div key={s.label} className="about-stat">
                    <div className="about-stat-num">{s.num}</div>
                    <div className="about-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
