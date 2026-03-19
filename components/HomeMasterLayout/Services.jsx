import ServiceCard from '../ServiceCard'
import CONFIG from '../Constants'

const Services = () => {
  const SERVICES = CONFIG.STATIC_CONTENT['en']['SERVICES_LIST']
  return (
    <section id="services" className="about alt-bg" style={{ borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
      <div className="container">
        <p className="section-label">Services</p>
        <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>What I do</h2>
        <p className="section-body" style={{ marginBottom: '2.5rem' }}>
          Independent advisory and hands-on architecture across the full customer data stack.
        </p>
        <div className="row gx-4 gy-4">
          {SERVICES.map(service => (
            <div className="col-lg-6" key={service.id}>
              <ServiceCard service={service} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
