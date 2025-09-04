import CertificationCard from '../CertificationCard'
import CONFIG from '../Constants'

const Certifications = ({ text }) => {
  const CERTIFICATIONS = CONFIG.STATIC_CONTENT["en"]["CERTIFICATIONS"];
  console.log('CONFIG.STATIC_CONTENT',CERTIFICATIONS);
  const RECOGNITIONS = CONFIG.STATIC_CONTENT["en"]["RECOGNITIONS"];
  return (
    <section id="services" className="about certification">
      <div className="container" data-aos="fade-up">
        <div className="row gx-0">
          <h2>Certifications & Recognitions</h2>
          <h3>Certifications</h3>
          {CERTIFICATIONS ? CERTIFICATIONS.map((certification) => (
            <div className="col-lg-4 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200" key={certification.id}>
              <CertificationCard certification={certification} />
            </div>
          )) : <></>}
        </div>
        <h3>Recognitions</h3>
          {RECOGNITIONS ? RECOGNITIONS.map((recognition) => (
            <div className="col-lg-4 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200" key={recognition}>
              🏆 {recognition} <br/>
            </div>
          )) : <></>}
      </div>
    </section>
  )
}
export default Certifications