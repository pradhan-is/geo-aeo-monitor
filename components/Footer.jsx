import CONFIG from "./Constants";
import Link from "next/link";
import { app, database } from '../firebase/client';
import { collection, addDoc } from 'firebase/firestore';
// import ReCaptcha from 'react-google-invisible-recaptcha'
import { useState } from "react";
import Modal from 'react-modal';

const Footer = ({ text }) => {
  const dbInstance = collection(database, 'newsletter');
  const [email, setEmail] = useState('');
  const [leadCreated, setLeadCreated] = useState(false);
  const [processing, setProcessing] = useState(false);
  let recaptcha;

  Modal.setAppElement("#hvalabMain");

  const clearLeadModal = () => {
    setLeadCreated(false);
  }
  const customStyles = {
    content: {
      top: '50%',
      left: '50%',
      right: 'auto',
      bottom: 'auto',
      marginRight: '-50%',
      transform: 'translate(-50%, -50%)',
    },
  };
  // Modal.setAppElement('#footer');

  const saveNewsletterData = () => {
    if(processing){ return; }
    addDoc(dbInstance, {
      email: email
    }).then(() => {
      console.log('data sent');
      setLeadCreated(true);
      setProcessing(false);
    });
  }

  // const saveNewsletter = () => {
  //   if(processing){ return; }
  //   setProcessing(true);
  //   recaptcha.execute();
  // }

  // const recaptchaResolved = () => {
  //   addDoc(dbInstance, {
  //       email: email
  //   }).then(() => {
  //     console.log('data sent');
  //     setLeadCreated(true);
  //     setProcessing(false);
  //   });
  // }
    return (
<footer id="footer" className="footer">

<Modal
  isOpen={leadCreated}
  style={customStyles}
  contentLabel="Example Modal"
  shouldCloseOnOverlayClick={true}
  shouldCloseOnEsc={true}
  handleRequestCloseFunc={clearLeadModal}
  onRequestClose={clearLeadModal}
>
  <h2 className="align-middle">Thank you!</h2>
  <h4>We would stay in touch</h4>
  <div><img src="/img/values-1.png" className="img-fluid modal-thank-you" alt=""/></div>
  <div >
    <button onClick={() => {setLeadCreated(false)}} className="act-btn flr">close</button>
  </div>
</Modal>

{/* NEWSLETTER BLOCK */}
{/* <div className="footer-newsletter">
  <div className="container">
    <div className="row justify-content-center">
      <div className="col-lg-12 text-center">
        <h4>Newsletter</h4>
        <p>Hear to daily dose on business, product and tech</p>
      </div>
      <div className="col-lg-6">
          <input type="email" className="form-control" name="email" 
            placeholder="Your Email"
            value={email} 
            onChange={(e) => setEmail(e.target.value)} />
          <button className="act-btn" 
            onClick={saveNewsletterData} >Subscribe</button>
      </div>
    </div>
  </div>
</div> */}

<div className="footer-top">
  <div className="container">
    <div className="row gy-4">
      <div className="col-lg-5 col-md-12 footer-info">
        <Link href="/" className="logo d-flex align-items-center">
          <a className="nav-link">Santosh Pradhan</a>
        </Link>
        {/* <p>Connect with me on Social Media.</p> */}
        <div className="social-links mt-3">
          <a href="https://www.twitter.com/ipradhansk" className="twitter" target="_blank" rel="noreferrer"><i className="bi bi-twitter"></i></a>
          <a href="https://www.facebook.com/ipradhansk" className="facebook" target="_blank" rel="noreferrer"><i className="bi bi-facebook"></i></a>
          <a href="https://www.instagram.com/ipradhansk" className="instagram" target="_blank" rel="noreferrer"><i className="bi bi-instagram"></i></a>
          <a href="https://www.linkedin.com/in/ipradhansk" className="linkedin" target="_blank" rel="noreferrer"><i className="bi bi-linkedin"></i></a>
        </div>
      </div>

      <div className="col-lg-4 col-6 footer-links">
        <h4>Useful Links</h4>
        <Link href="/" className="logo">
          <a className="">Home </a>
        </Link> | 
        <Link href="/blog" className="logo">
          <a className=""> Blog </a>
        </Link>  
        {/* <Link href="/services" className="logo d-flex align-items-center">
          <a className=""> Services</a>
        </Link> */}
      </div>

      {/* <div className="col-lg-2 col-6 footer-links">
        <h4>Our Services</h4>
        <ul>
          <li><i className="bi bi-chevron-right"></i> 
            <Link href="/services">
              <a className="nav-link">Web Design</a>
            </Link>
          </li>
          <li><i className="bi bi-chevron-right"></i> 
            <Link href="/services">
              <a className="nav-link">Web Development</a>
            </Link>
          </li>
          <li><i className="bi bi-chevron-right"></i> 
            <Link href="/services">
              <a className="nav-link">App Development</a>
            </Link>
          </li>
          <li><i className="bi bi-chevron-right"></i> 
            <Link href="/services">
              <a className="nav-link">Product Management</a>
            </Link>
          </li>
          <li><i className="bi bi-chevron-right"></i> 
            <Link href="/services">
              <a className="nav-link">Marketing</a>
            </Link>
          </li>
        </ul>
      </div> */}

      <div className="col-lg-3 col-md-12 footer-contact text-center text-md-start">
        <h4>Contact Me</h4>
        <p>
          {/* Lavanya <br/>
          Bhubaneswar, ODISHA 754025<br/>
          India <br/><br/> */}
          {/* <strong>Phone:</strong> {CONFIG.CONTACT_PHONE_1}<br/> */}
          <strong>Email:</strong> ipradhansk@gmail.com<br/>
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