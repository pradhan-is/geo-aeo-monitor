import Link from "next/link";

const Footer = () => {
  return (
    <footer id="footer" className="footer">
      <div className="footer-top">
        <div className="container">
          <div className="row gy-4">

            <div className="col-lg-5 col-md-12 footer-info">
              <Link href="/">
                <a className="footer-brand">pradhan.is</a>
              </Link>
              <p className="footer-tagline">
                Santosh Pradhan — MarTech Solutions Architect<br />
                Munich, Germany
              </p>
              <div className="social-links mt-3">
                <a href="https://www.linkedin.com/in/pradhan-is" target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">
                  <i className="bi bi-linkedin"></i>
                </a>
                <a href="https://www.twitter.com/ipradhansk" target="_blank" rel="noreferrer noopener" aria-label="Twitter">
                  <i className="bi bi-twitter"></i>
                </a>
                <a href="https://www.facebook.com/ipradhansk" target="_blank" rel="noreferrer noopener" aria-label="Facebook">
                  <i className="bi bi-facebook"></i>
                </a>
                <a href="https://marketplace.visualstudio.com/publishers/pradhan" target="_blank" rel="noreferrer noopener" aria-label="VS Code Marketplace">
                  <i className="bi bi-code-square"></i>
                </a>
              </div>
            </div>

            <div className="col-lg-4 col-6 footer-links">
              <h4>Links</h4>
              <ul>
                <li><Link href="/"><a>Home</a></Link></li>
                <li><Link href="/about"><a>Writing</a></Link></li>
                <li><Link href="/applications"><a>Applications</a></Link></li>
                <li><Link href="/architecture"><a>Architecture</a></Link></li>
                <li><Link href="/technology"><a>Technology</a></Link></li>
              </ul>
            </div>

            <div className="col-lg-3 col-md-12 footer-contact text-md-start">
              <h4>Contact</h4>
              <p>
                <a href="mailto:studio@pradhan.is">studio@pradhan.is</a><br />
                Munich, Bavaria, Germany
              </p>
            </div>

          </div>
        </div>
      </div>

      <div className="container">
        <div className="copyright">
          © {new Date().getFullYear()} Santosh Pradhan. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
