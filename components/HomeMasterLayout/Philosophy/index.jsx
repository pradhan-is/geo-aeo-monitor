import CONFIG from '../../Constants'

const Philosophy = () => {
  return (
    <section className="py-20 border-b border-edge">
      <div className="container">
        <p className="section-label">Philosophy</p>
        <h2 className="text-3xl font-semibold text-ink mb-10">How I think about the work</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {CONFIG.PHILOSOPHY.map(item => (
            <div
              key={item.principle}
              className="border-t-2 border-accent pt-5 pr-6 pb-6"
            >
              <p className="text-base font-semibold text-ink mb-2">{item.principle}</p>
              <p className="text-sm text-ink-2 leading-relaxed">{item.rationale}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Philosophy
