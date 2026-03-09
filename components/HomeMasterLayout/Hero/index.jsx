import Link from 'next/link'
import CONFIG from '../../Constants'

const Hero = ({  }) => {
  return (
    <section id="hero" className="hero d-flex align-items-center">
      <div className="container">
        <div className="row">
          <div className="col-lg-12 d-flex flex-column justify-content-center">
            <h2 data-aos="fade-up">{CONFIG.HOME_PAGE.HERO_SLOGAN}</h2>
            <h1 data-aos="fade-up">{CONFIG.HOME_PAGE.HERO_TITLE}</h1>
            
            <div className="hash-tag">
              <Link href="#solution-architecture" >
                <a className="">✓ Customer Data Unification</a>
              </Link>
              <Link href="#solution-architecture" >
                <a className="">✓ Omni-channel Personalization</a>
              </Link>
              <Link href="#frameworks" >
                <a className="">✓ Marketing Stack Optimization</a>
              </Link>
              <Link href="#technology-tools" >
                <a className="">✓ Marketing Automation</a>
              </Link>
              <Link href="#frameworks" >
                <a className="">✓ Measurement / Attribution</a>
              </Link>
              and more...
            </div>
            <div className="hero-separator"></div>
            
            {/* <div data-aos="fade-up" data-aos-delay="600">
                <span className="btn-get-started scrollto d-inline-flex align-items-center justify-content-center align-self-center">
                  <span>Free Consultation </span>
                  <i className="bi bi-arrow-right"></i>
                </span>
                
                <span className="btn-get-started secondary scrollto d-inline-flex align-items-center justify-content-center align-self-center">
                  <span>Services </span>
                  <i className="bi bi-arrow-right"></i>
                </span>
            </div> */}
          </div>
        </div>
      </div>
    </section>
    )
}
export default Hero