import CONFIG from '../../Constants'

const Perspective = () => {
  return (
    <section className="perspective">
      <div className="container">
        <div className="perspective-header">
          <p className="section-label">Point of view</p>
          <h2 className="section-title">What 14 years in enterprise MarTech teaches you</h2>
          <p className="perspective-intro">
            These aren't predictions. They're patterns I've seen repeat across organisations —
            from mid-market to DAX-listed — in the time I've spent building at this intersection.
          </p>
        </div>

        <div className="perspective-grid">
          {CONFIG.PERSPECTIVE.map((item, i) => (
            <div key={i} className="perspective-card">
              <div className="perspective-index">0{i + 1}</div>
              <blockquote className="perspective-claim">{item.claim}</blockquote>
              <p className="perspective-detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Perspective
