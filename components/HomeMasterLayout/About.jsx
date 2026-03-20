import CONFIG from '../Constants'

const About = () => {
  const { INTRO, CURRENT, EXPERTISE, EXPLORING, OPEN_FOR, STATS, PLATFORMS } = CONFIG.ABOUT

  return (
    <section id="about" className="py-20 border-b border-edge">
      <div className="container">
        <p className="section-label">About</p>
        <h2 className="text-3xl font-semibold text-ink max-w-lg mb-10">
          Closing the gap between customer data and customer experience.
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-12">
          {/* Left — prose */}
          <div>
            <p className="text-base text-ink leading-relaxed mb-5">{INTRO}</p>
            <p className="text-sm text-ink-2 leading-7 mb-8">{CURRENT}</p>

            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-3">
              Areas of deep expertise
            </p>
            <ul className="space-y-2 mb-8">
              {EXPERTISE.map(item => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-2">
                  <span className="text-accent mt-0.5 shrink-0">→</span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="text-sm text-ink-2 leading-7 mb-8">{EXPLORING}</p>

            {PLATFORMS && PLATFORMS.length > 0 && (
              <>
                <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-3">
                  Platforms &amp; tools
                </p>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map(p => (
                    <span
                      key={p}
                      className="text-xs font-medium text-ink-2 bg-surface-alt border border-edge rounded px-3 py-1"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right — sidebar */}
          <div className="bg-surface-alt border border-edge rounded-xl p-6">
            <p className="text-2xs font-bold uppercase tracking-[0.1em] text-ink-3 mb-4">
              Open for conversations on
            </p>
            <div className="space-y-2.5 mb-8">
              {OPEN_FOR.map(topic => (
                <div key={topic} className="flex items-start gap-2 text-sm text-ink-2">
                  <span className="text-accent shrink-0 mt-0.5">→</span>
                  {topic}
                </div>
              ))}
            </div>

            <div className="border-t border-edge pt-6 grid grid-cols-3 gap-4">
              {STATS.map(s => (
                <div key={s.label}>
                  <div className="text-2xl font-semibold text-ink">{s.num}</div>
                  <div className="text-xs text-ink-3 leading-tight mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
