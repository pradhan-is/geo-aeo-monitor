import ServiceCard from '../ServiceCard'
import CONFIG from '../Constants'

const Frameworks = ({ text }) => {
  const FRAMEWORKS = CONFIG.STATIC_CONTENT["en"]["FRAMEWORKS_LIST"];
  return (
    <section id="services" className="about">
      <div className="container" data-aos="fade-up">
        <div className="row gx-0">
          <h2>Applications</h2>
          {FRAMEWORKS ? FRAMEWORKS.map((service) => (
            <div className="col-lg-6 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200" key={service.id}>
              <ServiceCard service={service} />
            </div>
          )) : <></>}
        </div>
      </div>
    </section>
  )
}
export default Frameworks