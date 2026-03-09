import ServiceCard from '../ServiceCard'
import CONFIG from '../Constants'

const Contact = ({ text }) => {
  const SERVICES = CONFIG.STATIC_CONTENT["en"]["SERVICES"];
  return (
    <section id="services" className="about contact">
      <div className="container" data-aos="fade-up">
        <div className="row gx-0">
          <h2>Get in Touch</h2>
          <p>Ready to transform your marketing technology? Lets discuss your project.</p>
          <div className="col-lg-6 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200">
            <div className='contact-name'>Santosh Pradhan
              <a href="mailto:hello@pradhan.is" className="envelope" target="_blank" rel="noreferrer"><i className="bi bi-envelope-fill"></i></a>
              <a href="https://www.linkedin.com/in/pradhan-is" className="linkedin" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
            </div>
            <div className='contact-role'>MarTech Solutions Architect</div>
            <div className='contact-location'>📍 Munich, Germany</div>
          </div>
          <div className="col-lg-6 col-md-12 d-flex flex-column justify-content-top" data-aos="fade-up" data-aos-delay="200">
            
          </div>
        </div>
      </div>
    </section>
  )
}
export default Contact