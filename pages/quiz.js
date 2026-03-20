import Head from "next/head";
import Link from "next/link";
import CONFIG from "../components/Constants";

export default function Quiz() {
  return (
    <>
      <Head>
        <title>{CONFIG.HOME_PAGE.META_TITLE}</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta
          name="description"
          content={CONFIG.HOME_PAGE.META_DESCRIPTION}
        ></meta>
        <meta
          property="og:image"
          content="https://www.pradhan.is/img/profile.png"
        ></meta>
        <meta property="og:title" content={CONFIG.HOME_PAGE.META_TITLE}></meta>
        <meta
          property="og:description"
          content={CONFIG.HOME_PAGE.META_DESCRIPTION}
        ></meta>
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE}></meta>
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
        <meta property="og:url" content={CONFIG.HOST_URL}></meta>
        <meta name="robots" content="index, follow"></meta>
        <meta property="og:locale" content="en_US"></meta>
        <link rel="canonical" href={CONFIG.HOST_URL}></link>
      </Head>
      <section id="blog" className="blog blog-section">
        <div className="container" data-aos="fade-up">
          <div className="row">
            <Link href={"/quiz/digital-marketing-basics"} passHref>
              <article className="entry">
                <div className="entry-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={"/img/quiz/digital-marketing-basics.jpg"}
                    alt=""
                    className="img-fluid"
                  />
                </div>

                <h2 className="entry-title">
                  <a href={"/quiz/digital-marketing-basics"}>
                    Digital Marketing Basics Quiz: Test Your Knowledge!
                  </a>
                </h2>

                <div className="entry-meta">
                  <ul>
                    <li className="d-flex align-items-center">
                      <i className="bi bi-clock"></i> 20 mins
                    </li>
                  </ul>
                </div>

                <div className="entry-content">
                  <p>
                    Are you ready to put your digital marketing knowledge to the
                    test? Introducing the &quot;Digital Marketing Basics
                    Quiz,&quot; designed to assess your understanding of the
                    fundamental concepts and strategies in the world of digital
                    marketing. Whether you are a beginner looking to solidify
                    your foundational knowledge or a seasoned professional
                    seeking to refresh your skills, this quiz is perfect for
                    you.
                  </p>
                  <p>
                    Note: The &quot;Digital Marketing Basics Quiz&quot; is
                    purely educational and designed for self-assessment
                    purposes. It aims to provide a fun and interactive way to
                    enhance digital marketing knowledge and does not grant any
                    formal certification or accreditation.
                  </p>
                  <div className="read-more">
                    <a href={"/quiz/digital-marketing-basics"}>Start Quiz</a>
                  </div>
                </div>
              </article>
            </Link>

            <Link href={"/quiz/crm-basics"} passHref>
              <article className="entry">
                <div className="entry-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={"/img/quiz/crm-basics.jpg"}
                    alt=""
                    className="img-fluid"
                  />
                </div>

                <h2 className="entry-title">
                  <a href={"/quiz/crm-basics"}>
                    CRM Basics Quiz: Test Your Knowledge!
                  </a>
                </h2>

                <div className="entry-meta">
                  <ul>
                    <li className="d-flex align-items-center">
                      <i className="bi bi-clock"></i> 20 mins
                    </li>
                  </ul>
                </div>

                <div className="entry-content">
                  <p>
                  The CRM Basics Quiz is designed to test your knowledge of fundamental concepts and principles in Customer Relationship Management (CRM). This quiz aims to assess your understanding of key components, objectives, and benefits of CRM, as well as various strategies and techniques used in managing customer relationships. The quiz consists of 20 questions, each with multiple-choice options.
                  </p>
                  <p>
                  By taking this quiz, you will not only evaluate your proficiency in CRM fundamentals but also gain insights into best practices and strategies for effective customer relationship management. Whether you are a CRM beginner or seeking to refresh your knowledge, this quiz will help you gauge your understanding and identify areas for further improvement.
                  </p>
                  <div className="read-more">
                    <a href={"/quiz/crm-basics"}>Start Quiz</a>
                  </div>
                </div>
              </article>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
