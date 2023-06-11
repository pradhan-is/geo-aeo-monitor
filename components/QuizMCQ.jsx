import { useState } from "react";

const QuizMCQComponent = ({ questions }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);

  const handleAnswer = (selectedAnswer) => {
    if (selectedAnswer === questions[currentQuestion].answer) {
      setScore(score + 1);
    }

    if (currentQuestion <= questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  return (
    <div className="question-wrapper">
      {currentQuestion < questions.length ? (
        <div className="question-container">
          <span>
            Question {currentQuestion+1} of {questions.length}
          </span>
          <h3>{questions[currentQuestion].question}</h3>
          <ul className="options-list">
            {questions[currentQuestion].options.map((option, index) => (
              <li key={index} onClick={() => handleAnswer(option)}>
                {option}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="result-container">
          <h2>Quiz Complete!</h2>
          <h3 className="result-score">
            Your score: {score}/{questions.length}
          </h3>
          <h3>Questions and Answers:</h3>
          <div className="results-list">
            {questions.map((question, index) => (
              <div key={index} className="correct-answers">
                <div><span className="qa-highlight">Q: </span>{question.question}</div>
                <div className="options-recap">
                  {question.options.map((option, index) => (
                    <div key={index}>- {option}</div>
                  ))}
                </div>
                <div><span className="qa-highlight">A: </span>{question.answer}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizMCQComponent;
