import React, { useState, useEffect } from "react";
import questionsData from "./questions.json";
import "./App.css";

function formatTimestamp(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

function IconCheck() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      width="18"
      height="18"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M20 6L9 17l-5-5"
        stroke="#10b981"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCross() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      width="18"
      height="18"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18 6L6 18M6 6l12 12"
        stroke="#ff5c5c"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [history, setHistory] = useState([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [historyOpen, setHistoryOpen] = useState(true);
  const [selectedHistory, setSelectedHistory] = useState(null);

  useEffect(() => {
    if (questionsData.questions && questionsData.questions.length > 0) {
      setQuizTitle(questionsData.title || "Quiz");
      pickRandomQuestion();
    }
    const storedHistory = localStorage.getItem("quizHistory");
    if (storedHistory) setHistory(JSON.parse(storedHistory));
  }, []);

  const pickRandomQuestion = () => {
    const randomIndex = Math.floor(
      Math.random() * questionsData.questions.length
    );
    setCurrentQuestion(questionsData.questions[randomIndex]);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleAnswerSelect = (choice) => {
    if (!showResult && currentQuestion) {
      setSelectedAnswer(choice);
      setShowResult(true);
      const isCorrect = choice === currentQuestion.answer;
      const newEntry = {
        question: currentQuestion.question,
        selected: choice,
        correct: currentQuestion.answer,
        isCorrect,
        timestamp: new Date().toISOString(),
      };
      const updatedHistory = [...history, newEntry];
      setHistory(updatedHistory);
      localStorage.setItem("quizHistory", JSON.stringify(updatedHistory));
    }
  };

  const correctCount = history.filter((h) => h.isCorrect).length;

  const clearHistory = () => {
    localStorage.removeItem("quizHistory");
    setHistory([]);
    setSelectedHistory(null);
  };

  const openHistoryDetail = (h) => {
    setSelectedHistory(h);
  };

  const closeHistoryDetail = () => setSelectedHistory(null);

  return (
    <div className="app-shell">
      <div className="bg-shapes" aria-hidden>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="g1" x1="0" x2="1">
              <stop offset="0" stopColor="#39b2ff" stopOpacity="0.18" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <circle cx="200" cy="150" r="220" fill="url(#g1)" />
          <circle cx="1400" cy="700" r="320" fill="#8b5cf6" opacity="0.06" />
          <rect
            x="900"
            y="60"
            width="500"
            height="500"
            rx="20"
            fill="#14b8a6"
            opacity="0.02"
            transform="rotate(25 900 60)"
          />
        </svg>
      </div>

      <div className="card" role="main">
        <div className="card-header">
          <div className="quiz-title">
            <h1>{quizTitle}</h1>
            <div className="title-decor" />
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="stats">
              Answered: {history.length} • Correct: {correctCount}
            </div>
          </div>
        </div>

        <div className="question-area">
          {currentQuestion ? (
            <>
              <h2 className="question-text">{currentQuestion.question}</h2>

              <ul className="choices-list">
                {currentQuestion.choices.map((choice, idx) => {
                  const cls = showResult
                    ? choice === currentQuestion.answer
                      ? "choice-button correct"
                      : choice === selectedAnswer &&
                        choice !== currentQuestion.answer
                      ? "choice-button incorrect"
                      : "choice-button"
                    : "choice-button";
                  return (
                    <li key={idx}>
                      <button
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showResult}
                        className={cls}
                        aria-pressed={selectedAnswer === choice}
                      >
                        <span className="marker" aria-hidden />
                        <span className="choice-text">{choice}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className={`explanation ${showResult ? "show" : ""}`}>
                <strong>Explanation:</strong> {currentQuestion.explanation}
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button className="next-button" onClick={pickRandomQuestion}>
                    Next Question
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p>No questions available. Add some to questions.json!</p>
          )}
        </div>

        <aside className="side-panel" aria-label="Sidebar">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontWeight: 700 }}>Session</div>
            <button
              className="history-toggle"
              onClick={() => setHistoryOpen((s) => !s)}
            >
              {historyOpen ? "Hide" : "Show"} history
            </button>
          </div>

          <div
            className="history-panel"
            style={{ display: historyOpen ? "block" : "none" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: 8,
              }}
            >
              <button className="history-clear" onClick={clearHistory}>
                Clear History
              </button>
            </div>
            {history.length === 0 ? (
              <div style={{ color: "#86a6c9", textAlign: "center" }}>
                No history yet — answer a question to start.
              </div>
            ) : (
              [...history].reverse().map((h, i) => (
                <div
                  key={i}
                  onClick={() => openHistoryDetail(h)}
                  title="Click for details"
                  className={`history-item ${
                    h.isCorrect ? "correct" : "incorrect"
                  }`}
                >
                  <div className="icon">
                    {h.isCorrect ? <IconCheck /> : <IconCross />}
                  </div>
                  <div className="text">
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      {h.question}
                    </div>
                    <div style={{ fontSize: 12, color: "#9fb0d1" }}>
                      {h.selected} • {formatTimestamp(h.timestamp)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
      {selectedHistory && (
        <div
          className="modal-overlay"
          onClick={closeHistoryDetail}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>History Detail</h3>
              <button className="history-clear" onClick={closeHistoryDetail}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <div style={{ fontWeight: 700, marginBottom: 8 }}>
                {selectedHistory.question}
              </div>
              <div style={{ marginBottom: 6 }}>
                <strong>Your answer:</strong> {selectedHistory.selected}
              </div>
              <div style={{ marginBottom: 6 }}>
                <strong>Correct answer:</strong> {selectedHistory.correct}
              </div>
              <div style={{ marginBottom: 6 }}>
                <strong>Result:</strong>{" "}
                {selectedHistory.isCorrect ? "Correct" : "Incorrect"}
              </div>
              <div style={{ marginBottom: 10, color: "#9fb0d1" }}>
                <strong>When:</strong>{" "}
                {formatTimestamp(selectedHistory.timestamp)}
              </div>
              <div
                style={{
                  marginTop: 8,
                  padding: 12,
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: 8,
                }}
              >
                <strong>Explanation:</strong>
                <div style={{ marginTop: 6 }}>
                  {selectedHistory.explanation || "No explanation provided."}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
