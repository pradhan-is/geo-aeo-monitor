import { useState } from "react"
import useLocalStorage from "../components/LocalStorage"
import Link from 'next/link'
import CONFIG from './Constants'

const About = ({}) => {
  const [localFullName, setLocalFullName] = useLocalStorage("fullName", "")
  const [localInterest, setLocalInterest] = useLocalStorage("interest", "")
  const [userFullName, setUserFullName] = useState(localFullName);
  const [userInterest, setUserInterest] = useState(localInterest);

  // When user submits the form, save the favorite number to the local storage
  const saveToLocalStorage = e => {
    e.preventDefault()
    setLocalFullName(userFullName)
    setLocalInterest(userInterest ? userInterest : 'martech')
  }
  return (
    <section id="hero" className="hero d-flex align-items-center">
      <div className="container">
        <div className="row">
          <div className="col-lg-12 d-flex flex-column justify-content-center">
            <h2 data-aos="fade-up">Learn, Build & Scale</h2>
            <h1 data-aos="fade-up">{CONFIG.HOME_PAGE.HERO_TITLE}</h1>
            
            <div className="hash-tag">
              <Link href="/blog/" >
                <a className="">#architecture</a>
              </Link>
              <Link href="/blog/" >
                <a className="">#frameworks</a>
              </Link>
              <Link href="/blog/" >
                <a className="">#technology</a>
              </Link>
            </div>
            <div className="hero-separator"></div>
            {localFullName ? 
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
                  {/* & my email address is 
                  <input type='text' placeholder='your email' className='hero-input-text'></input>  */}
                  . I am a 
                  <select name="persona" id="persona" className='hero-input-select' value={userInterest}  onChange={e => setUserInterest(e.target.value)}>
                    <option value="martech">Martech Enthusiast</option>
                    <option value="recruitment">Recruiter</option>
                    <option value="casual">Casual browser</option>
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
              </>}
          </div>
        </div>
      </div>
    </section>
    )
}
export default About