import CONFIG from '../Constants'

const About = () => {
  const { INTRO, CURRENT, EXPERTISE, EXPLORING, STATS } = CONFIG.ABOUT

  return (
    <section id="about" className="about">
      <div className="container">
        <p className="section-label">About</p>
        <h2 className="section-title">Architect by background.<br />Builder by nature.</h2>

        <div className="row gx-5">
          <div className="col-lg-7">
            <p style={{ fontSize: '1.1rem', lineHeight: 1.75, color: 'var(--color-text-2)', marginBottom: '1.5rem' }}>
              {INTRO}
            </p>

            <p style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.75rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Deep expertise in
            </p>
            <ul style={{ paddingLeft: '1.25rem', marginBottom: '1.5rem' }}>
              {EXPERTISE.map(item => (
                <li key={item} style={{ color: 'var(--color-text-2)', lineHeight: 1.7, marginBottom: '0.35rem' }}>
                  {item}
                </li>
              ))}
            </ul>

            <p style={{ color: 'var(--color-text-2)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              <strong style={{ color: 'var(--color-text)' }}>Current focus: </strong>{CURRENT}
            </p>

            <p style={{ color: 'var(--color-text-2)', lineHeight: 1.7, fontSize: '0.95rem' }}>
              {EXPLORING}
            </p>
          </div>

          <div className="col-lg-5 mt-4 mt-lg-0">
            <div style={{
              background: 'var(--color-bg-alt)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '2rem',
              height: '100%',
            }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '1.25rem' }}>
                Happy to discuss
              </p>
              {[
                'CDP strategy & architecture',
                'MarTech modernisation',
                'AI-driven marketing automation',
                'Post-cookie customer data strategy',
                'Composable MarTech architectures',
              ].map(topic => (
                <div key={topic} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.6rem 0',
                  borderBottom: '1px solid var(--color-border)',
                  fontSize: '0.9rem',
                  color: 'var(--color-text-2)',
                }}>
                  <span style={{ color: 'var(--color-accent-mid)', fontWeight: 600, fontSize: '0.8rem' }}>→</span>
                  {topic}
                </div>
              ))}

              <div style={{ display: 'flex', gap: '2rem', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-border)' }}>
                {STATS.map(s => (
                  <div key={s.label}>
                    <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-accent-dark)', lineHeight: 1 }}>{s.num}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-3)', marginTop: '0.2rem' }}>{s.label}</div>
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
