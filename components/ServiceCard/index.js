const ServiceCard = ({ service }) => {
  return (
    <div className="border border-edge rounded-lg p-6 hover:shadow-card-hover hover:border-edge-dark transition-all h-full">
      {service.category && (
        <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent mb-2">
          {service.category}
        </p>
      )}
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
      {service.url && (
        <a
          href={service.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-xs font-medium text-accent hover:text-accent-dark transition-colors gap-1"
        >
          → Download / Learn More
        </a>
      )}
    </div>
  )
}

export default ServiceCard
