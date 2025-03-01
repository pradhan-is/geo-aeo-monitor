const About = ({ text }) => {
    return (
<section id="about" className="about">

<div className="container" data-aos="fade-up">
  <div className="row gx-0">

    <div className="col-lg-6 d-flex flex-column justify-content-center" data-aos="fade-up" data-aos-delay="200">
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
    </div>

  </div>
</div>
</section>
    )
}
export default About