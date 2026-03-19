import CONFIG from '../../Constants'

const Experience = () => {
  return (
    <section className="experience">
      <div className="container">
        <p className="section-label">Experience</p>
        <h2 className="section-title" style={{ marginBottom: '3rem' }}>14+ years across enterprise tech</h2>

        <div className="row">
          <div className="col-lg-8">
            <div className="experience-list">
              {CONFIG.EXPERIENCE.map(job => (
                <div key={job.id} className="experience-item">
                  <div className="exp-meta">{job.period} · {job.location}</div>
                  <div className="exp-title">{job.title}</div>
                  <div className="exp-company">{job.company}</div>
                  {job.bullets && job.bullets.length > 0 && (
                    <ul className="exp-bullets">
                      {job.bullets.map(b => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4 mt-4 mt-lg-0">
            <div style={{
              position: 'sticky',
              top: '5rem',
              background: 'var(--color-bg-alt)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
            }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: '1rem' }}>
                Salesforce Certifications
              </p>
              {CONFIG.STATIC_CONTENT.en.CERTIFICATIONS.map(cert => (
                <div key={cert.id} style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-2)', marginBottom: '0.35rem' }}>
                    {cert.provider} · {cert.technology}
                  </div>
                  {cert.items.map(item => (
                    <div key={item} style={{ fontSize: '0.8rem', color: 'var(--color-text-3)', lineHeight: 1.5, paddingLeft: '0.75rem', borderLeft: '2px solid var(--color-border)', marginBottom: '0.2rem' }}>
                      {item}
                    </div>
                  ))}
                </div>
              ))}

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-2)', fontWeight: 500 }}>
                  🏆 {CONFIG.STATIC_CONTENT.en.RECOGNITIONS[0]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Experience
