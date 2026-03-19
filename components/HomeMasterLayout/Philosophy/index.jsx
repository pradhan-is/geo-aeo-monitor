import CONFIG from '../../Constants'

const Philosophy = () => {
  return (
    <section className="philosophy">
      <div className="container">
        <p className="section-label">Philosophy</p>
        <h2 className="section-title" style={{ marginBottom: '2.5rem' }}>How I think about the work</h2>
        <div className="philosophy-grid">
          {CONFIG.PHILOSOPHY.map(item => (
            <div key={item.principle} className="philosophy-card">
              <div className="principle">{item.principle}</div>
              <div className="rationale">{item.rationale}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Philosophy
