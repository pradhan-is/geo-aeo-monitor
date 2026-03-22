import CONFIG from '../Constants'

const Services = () => {
  const SERVICES = CONFIG.STATIC_CONTENT['en']['SERVICES_LIST']

  return (
    <section className="py-20 bg-surface-alt border-b border-edge">
      <div className="container">
        <p className="section-label">Services</p>
        <h2 className="text-3xl font-semibold text-ink mb-3">What I do</h2>
        <p className="text-sm text-ink-2 mb-2 max-w-xl leading-relaxed">
          Independent advisory and hands-on architecture across the full customer data and MarTech stack.
        </p>
        <p className="text-xs text-ink-3 mb-10 max-w-2xl leading-relaxed">
          I work best with mid-market to enterprise organisations running Adobe Experience Cloud or Salesforce stacks — or evaluating their first CDP investment — who need vendor-neutral architecture, not another agency pitch.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SERVICES.map(service => (
            <div
              key={service.id}
              className="bg-surface border border-edge rounded-lg p-6 hover:shadow-card-hover hover:border-edge-dark transition-all"
            >
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-2">
                {service.category}
              </p>
              <h3 className="text-base font-semibold text-ink mb-2">{service.service}</h3>
              <p className="text-sm text-ink-2 leading-relaxed mb-4">{service.desciption}</p>
              {service.items && service.items.length > 0 && (
                <ul className="space-y-1.5 mb-4">
                  {service.items.map(item => (
                    <li key={item} className="flex items-start gap-2 text-xs text-ink-3">
                      <span className="text-accent mt-0.5 shrink-0">→</span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {service.outcome && (
                <div className="pt-4 border-t border-edge">
                  <p className="text-2xs font-bold uppercase tracking-[0.08em] text-ink-3 mb-1">Outcome</p>
                  <p className="text-xs text-ink-2 leading-relaxed">{service.outcome}</p>
                </div>
              )}
              {service.idealFor && (
                <p className="text-2xs text-ink-3 mt-2 leading-relaxed">
                  <span className="font-semibold">Best for: </span>{service.idealFor}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
