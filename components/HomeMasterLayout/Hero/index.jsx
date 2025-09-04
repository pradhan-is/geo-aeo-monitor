import Link from 'next/link'
import CONFIG from '../../Constants'

const Hero = ({ userFullName, userInterest, setUserFullName, 
  setUserInterest, localFullName, localInterest, saveToLocalStorage }) => {
  return (
    <section id="hero" className="hero d-flex align-items-center">
      <div className="container">
        <div className="row">
          <div className="col-lg-12 d-flex flex-column justify-content-center">
            <h2 data-aos="fade-up">{CONFIG.HOME_PAGE.HERO_SLOGAN}</h2>
            <h1 data-aos="fade-up">{CONFIG.HOME_PAGE.HERO_TITLE}</h1>
            
            <div className="hash-tag">
              <Link href="#solution-architecture" >
                <a className="">✓ Customer Experience Strategy</a>
              </Link>
              <Link href="#frameworks" >
                <a className="">✓ Marketing Technology Stack Optimization</a>
              </Link>
              <Link href="#technology-tools" >
                <a className="">✓ Digital Transformation</a>
              </Link>
              {/* <Link href="#technology-trends" >
                <a className="">#proof-of-concept</a>
              </Link> */}
              and more...
            </div>
            <div className="hero-separator"></div>
            
            <div data-aos="fade-up" data-aos-delay="600">
                <span className="btn-get-started scrollto d-inline-flex align-items-center justify-content-center align-self-center" onClick={saveToLocalStorage}>
                  <span>Free Consultation </span>
                  <i className="bi bi-arrow-right"></i>
                </span>
                
                <span className="btn-get-started secondary scrollto d-inline-flex align-items-center justify-content-center align-self-center" onClick={saveToLocalStorage}>
                  <span>Services </span>
                  <i className="bi bi-arrow-right"></i>
                </span>
            </div>

            {/* {localFullName ? 
            <>
              <div className="hero-bubble left">
                <h3 className="hero-intro">
                  Hello {localFullName}, I am Santosh KP <img src="/favicon.ico" className="img-fluid" alt="santosh"/>, MarTech Solutions Architect. 
                  I am here to help you with {localInterest}.
                I love creating tailored Customer Experience, using 
                  Marketing technologies. </h3>
                <h3 className="hero-intro">
                  Located in 🇩🇪 Munich, Germany. You can connect with me here:
                    <span className="social-links mt-3">
                      <a href="https://www.twitter.com/ipradhans" className="twitter" target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
                      <a href="https://www.linkedin.com/in/ipradhans" className="linkedin" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
                    </span>
                </h3>
              </div>
            </> :
            <>
            <div className="hero-bubble left">
              <h3 className="hero-intro">I am Santosh KP <img src="/favicon.ico" className="img-fluid" alt="santosh"/>, MarTech Solutions Architect. 
              I love creating tailored Customer Experience, using 
                Marketing technologies. </h3>
              <h3 className="hero-intro">
                Located in 🇩🇪 Munich, Germany. You can connect with me here:
                  <span className="social-links mt-3">
                    <a href="https://www.twitter.com/ipradhans" className="twitter" target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
                    <a href="https://www.linkedin.com/in/ipradhans" className="linkedin" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
                  </span>
              </h3>
              <h3 className="hero-intro">To know more here, please let me know what are your interests: </h3>
            </div>
              <div className="hero-bubble right">
                <h3 className="hero-intro">My name is 
                  <input type='text' placeholder='your name' className='hero-input-text' 
                    value={userFullName} onChange={e => setUserFullName(e.target.value)}></input> 
                  . I am a 
                  <select name="persona" id="persona" className='hero-input-select' value={userInterest}  onChange={e => setUserInterest(e.target.value)}>
                    <option value="martech">Martech Enthusiast</option>
                    <option value="recruitment">Recruiter</option>
                    <option value="casual">Casual Browser</option>
                  </select>
                </h3>
                <div data-aos="fade-up" data-aos-delay="600">
                  <div className="text-center text-lg-start">
                    <span className="btn-get-started scrollto d-inline-flex align-items-center justify-content-center align-self-center" onClick={saveToLocalStorage}>
                      <span>Personalize</span>
                      <i className="bi bi-arrow-right"></i>
                    </span>
                  </div>
                </div>
                <div className="hero-warn">ℹ On click, your data is saved on your browser local storage. No data is stored on a server, or shared with third-party 😉</div>
              </div>
              </>} */}
          </div>
        </div>
      </div>
    </section>
    )
}
export default Hero