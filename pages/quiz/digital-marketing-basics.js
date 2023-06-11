import { useEffect, useState } from "react";
import Head from "next/head";
import QuizMCQComponent from "../../components/QuizMCQ";
import questionsDigitalMarketingBasics from "../../assets/QuizDigitalMarketingBasics.json";
import CONFIG from '../../components/Constants'

export default function DigitalMarketingBasicsQuiz() {
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    const shuffledData = shuffleArray(questionsDigitalMarketingBasics);
    const randomSubset = shuffledData.slice(0, 20);
    setQuestions(randomSubset);
  }, []);

  // Function to shuffle an array
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const pageMeta = {
    META_TITLE: "Digital Marketing Basics Quiz",
    META_DESCRIPTION: "Digital Marketing Basics Quiz - Check your knowledge on Digital Marketing"
  }

  return (
    <>
      <Head>
        <title>Digital Marketing Quiz</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta name="description" content={pageMeta.META_DESCRIPTION}></meta>
        <meta property="og:image" content="https://www.santoshpradhan.com/img/profile.png"></meta>
        <meta property="og:title" content={pageMeta.META_TITLE}></meta>
        <meta property="og:description" content={pageMeta.META_DESCRIPTION}></meta>
        <meta property="og:type" content={CONFIG.META_OG_TYPE_WEBSITE}></meta>
        <meta property="og:site_name" content={CONFIG.META_OG_SITENAME}></meta>
        <meta property="og:url" content={CONFIG.HOST_URL}></meta>
        <meta name="robots" content="index, follow"></meta>
        <meta property="og:locale" content="en_US"></meta>
        <link rel="canonical" href={CONFIG.HOST_URL}></link>
      </Head>
      <section className="d-flex align-items-center">
        <div className="container" data-aos="fade-up">
          <div className="row quiz-container">
            {questions.length > 0 ? (
              <QuizMCQComponent questions={questions} />
            ) : (
              <p>Loading2...</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
