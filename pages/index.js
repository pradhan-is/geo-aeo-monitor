import Head from 'next/head'
import About from '../components/About'
import Values from '../components/Values'
import Timeline from '../components/Timeline'
// import Newsletter from '../components/Newsletter'
import CONFIG from '../components/Constants'

export default function Home({ posts, popularArticles }) {
  return (
    <>
      <Head>
        <title>{CONFIG.HOME_PAGE.META_TITLE}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content={CONFIG.HOME_PAGE.META_DESCRIPTION}></meta>
        <meta property="og:image" content="https://www.santoshpradhan.com/img/profile.png"></meta>
        <meta property="og:title" content={CONFIG.HOME_PAGE.META_TITLE}></meta>
        <meta property="og:description" content={CONFIG.HOME_PAGE.META_DESCRIPTION}></meta>
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE}></meta>
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
        <meta property="og:url" content={CONFIG.HOST_URL}></meta>
        <meta name="robots" content="index, follow"></meta>
        <meta property="og:locale" content="en_US"></meta>
        <link rel="canonical" href={CONFIG.HOST_URL}></link>
      </Head>
    <section id="hero" className="hero d-flex align-items-center">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 hero-img" data-aos="zoom-out" data-aos-delay="200">
            <img src="/img/profile.png" className="img-fluid" alt=""/>
          </div>
          <div className="col-lg-6 d-flex flex-column justify-content-center">
            <h2 data-aos="fade-up">I am Santosh, and ask me about</h2><br/>
            <h1 data-aos="fade-up"> <i className="bi bi-arrow-right"></i> CRM</h1>
            <h1 data-aos="fade-up"> <i className="bi bi-arrow-right"></i> Digital Marketing</h1>
            <h1 data-aos="fade-up"> <i className="bi bi-arrow-right"></i> Cloud Computing</h1>
            <h1 data-aos="fade-up"> <i className="bi bi-arrow-right"></i> Mobile Apps</h1>
            <h1 data-aos="fade-up"> <i className="bi bi-arrow-right"></i> UI Frameworks</h1>
            <div className="social-links mt-3">
              <a href="https://www.twitter.com/ipradhansk" className="twitter" target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
              <a href="https://www.facebook.com/ipradhansk" className="facebook" target="_blank" rel="noreferrer"><i className="bi bi-facebook"></i></a>
              <a href="https://www.instagram.com/ipradhansk" className="instagram" target="_blank" rel="noreferrer"><i className="bi bi-instagram"></i></a>
              <a href="https://www.linkedin.com/in/ipradhansk" className="linkedin" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
            </div>
            <div data-aos="fade-up" data-aos-delay="600">
              <div className="text-center text-lg-start">
                <a href="#about" className="btn-get-started scrollto d-inline-flex align-items-center justify-content-center align-self-center">
                  <span>Know More </span>
                  <i className="bi bi-arrow-right"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <About />
    <Values />
    <Timeline />
    {/* <Newsletter /> */}
    {/* <Count />
    <Contact /> */}
    </>
  )
}