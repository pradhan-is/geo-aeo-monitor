import CONFIG from '../../Constants'

const Perspective = () => {
  return (
    <section className="bg-accent-dark py-20 border-b border-[#1a3060]">
      <div className="container">
        <div className="mb-12">
          <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-3">
            Perspective
          </p>
          <h2 className="text-3xl font-semibold text-white max-w-lg mb-4">
            Patterns from the enterprise coalface
          </h2>
          <p className="text-sm text-white/70 leading-relaxed max-w-2xl">
            These aren&apos;t predictions. They&apos;re observations that repeat — across mid-market and DAX-listed organisations alike — when you spend long enough building at the intersection of marketing, data, and technology.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CONFIG.PERSPECTIVE.map((item, i) => (
            <div
              key={i}
              className="border border-white/10 rounded-lg p-6 hover:border-white/25 transition-colors"
            >
              <div className="text-2xs font-bold text-white/30 mb-4 tracking-widest">
                0{i + 1}
              </div>
              <blockquote className="text-base font-medium text-white leading-snug mb-3">
                {item.claim}
              </blockquote>
              <p className="text-sm text-white/60 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Perspective
