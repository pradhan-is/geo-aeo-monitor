import Link from "next/link";

const Footer = ({ text }) => {
    return (
<footer id="footer" className="footer">

<div className="footer-top">
  <div className="container">
    <div className="row gy-4">
      <div className="col-lg-5 col-md-12 footer-info">
        <Link href="/" className="logo d-flex align-items-left">
          <a>Santosh KP</a>
        </Link>
        {/* <p>Connect with me on Social Media.</p> */}
        <div className="social-links mt-3">
          <a href="https://www.twitter.com/ipradhans" className="twitter" target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
          <a href="https://www.linkedin.com/in/pradhan-is" className="linkedin" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
        </div>
      </div>

      <div className="col-lg-4 col-6 footer-links">
        <h4>Useful Links</h4>
        <Link href="/" className="logo">
          <a className="">Home </a>
        </Link> 
        {/* <Link href="/blog" className="logo">
          <a className=""> Blog </a>
        </Link> */}
      </div>

      <div className="col-lg-3 col-md-12 footer-contact text-center text-md-start">
        <h4>Contact Me</h4>
        <p>
          <strong>Email:</strong> studio@pradhan.is<br/>
        </p>

      </div>

    </div>
  </div>
</div>

<div className="container">
  <div className="copyright">
    © Copyright <strong><span>Santosh Pradhan</span></strong>. All Rights Reserved
  </div>
</div>
</footer>
    )
}
export default Footer