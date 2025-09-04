const About = ({ text }) => {
    return (
<section id="about" className="about">

<div className="container" data-aos="fade-up">
  <div className="row gx-0">
    <h2>About Santosh KP</h2>
    <div className="content">
      <p>
        <b>MarTech Solutions Architect</b> with deep expertise in Salesforce & Adobe ecosystem, Data & Analytics, Customer Experience optimization, and Digital Transformation Strategies.
      </p>
      <p>
        Based in <strong>Munich, Germany</strong>, I help businesses across Bavaria and internationally leverage marketing technology to drive growth, 
        improve customer engagement, and optimize their digital marketing operations.
      </p>
      <p>
        With over <strong>14 years of consulting experience</strong> and <strong>15+ Salesforce certifications</strong>, I specialize in:
      </p>
      <ul>
        <li>Marketing Automation implementation and optimization</li>
        <li>Customer journey mapping and automation</li>
        <li>Data-driven marketing strategies</li>
        <li>B2B marketing technology stack optimization</li>
        <li>Digital transformation consulting</li>
      </ul>
      <div className="stats">
        <span className="stats-wrapper">
          <span className="stats-num">14+</span>
          <span className="stats-label">Years of Experience</span>
        </span>
        <span className="stats-wrapper">
          <span className="stats-num">15+</span>
          <span className="stats-label">Salesforce Certifications</span>
        </span>
        <span className="stats-wrapper">
          <span className="stats-num">3</span>
          <span className="stats-label">Years Marketing Champion</span>
        </span>
      </div>
    </div>

    {/* <div className="col-lg-6 d-flex flex-column justify-content-center" data-aos="fade-up" data-aos-delay="200">
      <div className="content">
        <h3>Product & Engineering</h3>
        <h2>Solving Customer Problems with Technology</h2>
        <p>
          11+ Years of expeience in Consulting, Product and Technology<br/>
          15+ Certification from Salesforce <br/>
          Marketing Cloud Chamption 2020-2022<br/><br/>
          Driven by Outcome and Customer Experience. 
        </p>
        <div className="text-center text-lg-start">
          <a href="#values" className="btn-read-more d-inline-flex align-items-center justify-content-center align-self-center">
            <span>Read More</span>
            <i className="bi bi-arrow-right"></i>
          </a>
        </div>
      </div>
    </div>

    <div className="col-lg-6 d-flex align-items-center" data-aos="zoom-out" data-aos-delay="200">
      <img src="/img/about.png" className="img-fluid" alt="" />
    </div> */}

  </div>
</div>
</section>
    )
}
export default About