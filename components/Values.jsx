const Values = ({ text }) => {
    return (
<section id="values" className="values">

  <div className="container" data-aos="fade-up">

    <header className="section-header">
      <h2>Values</h2>
      <p>Believe in</p>
    </header>

    <div className="row">

      <div className="col-lg-4" data-aos="fade-up" data-aos-delay="200">
        <div className="box">
          <img src="/img/values-1.png" className="img-fluid" alt="" />
          <h3>Customer Experience</h3>
          <p>Understanding People. Their Experience is at the center of every Product</p>
        </div>
      </div>

      <div className="col-lg-4 mt-4 mt-lg-0" data-aos="fade-up" data-aos-delay="400">
        <div className="box">
          <img src="/img/values-2.png" className="img-fluid" alt="" />
          <h3>Outcome over Output</h3>
          <p>Build what business needs to grow</p>
        </div>
      </div>

      <div className="col-lg-4 mt-4 mt-lg-0" data-aos="fade-up" data-aos-delay="600">
        <div className="box">
          <img src="/img/values-3.png" className="img-fluid" alt="" />
          <h3>Time to Market</h3>
          <p>Time to market is essential for any business. So start quick, learn fast, and get better</p>
        </div>
      </div>

    </div>
  </div>
</section>
    )
}
export default Values