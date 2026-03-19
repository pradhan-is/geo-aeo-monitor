import CONFIG from '../Constants'

const Frameworks = () => {
  const FRAMEWORKS = CONFIG.STATIC_CONTENT['en']['FRAMEWORKS_LIST']

  return (
    <section className="py-20 border-b border-edge">
      <div className="container">
        <p className="section-label">Applications</p>
        <h2 className="text-3xl font-semibold text-ink mb-10">Tools I&apos;ve built</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FRAMEWORKS && FRAMEWORKS.map(app => (
            <div
              key={app.id}
              className="border border-edge rounded-lg p-6 hover:shadow-card-hover hover:border-edge-dark transition-all"
            >
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-2">
                {app.category}
              </p>
              <h3 className="text-base font-semibold text-ink mb-2">{app.service}</h3>
              <p className="text-sm text-ink-2 leading-relaxed mb-4">{app.desciption}</p>
              {app.items && app.items.length > 0 && (
                <ul className="space-y-1.5 mb-4">
                  {app.items.map(item => (
                    <li key={item} className="flex items-start gap-2 text-xs text-ink-3">
                      <span className="text-accent mt-0.5 shrink-0">→</span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {app.url && (
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs font-medium text-accent hover:text-accent-dark transition-colors gap-1"
                >
                  View on VS Code Marketplace →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Frameworks
