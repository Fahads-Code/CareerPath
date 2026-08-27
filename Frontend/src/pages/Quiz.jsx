import { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Spinner, PageLoader } from '../components/Loader'
import './Quiz.css'
import { API_URL as API } from '../config'

const dimensionLabels = {
  technical: 'Technical', creative: 'Creative', social: 'Social',
  business: 'Business', research: 'Research', practical: 'Practical'
}
const dimensionColors = {
  technical: '#3f6b54', creative: '#a9762f', social: '#5b6472',
  business: '#17233d', research: '#92600f', practical: '#a8462f'
}

function Quiz() {
  const navigate = useNavigate()
  const [view, setView] = useState('welcome')
  const [phase, setPhase] = useState(1)
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [results, setResults] = useState(null)
  const [history, setHistory] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [user, setUser] = useState(null)
  const [detectedDimensions, setDetectedDimensions] = useState([])

  const phase1AnswersRef = useRef([])
  const phase2AnswersRef = useRef([])
  const submitFinalRef = useRef(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token || !userData) { navigate('/login'); return }
    setUser(JSON.parse(userData))
    fetchAll(token)
  }, [navigate])

  const fetchAll = async (token) => {
    try {
      const [qRes, hRes] = await Promise.all([
        fetch(`${API}/quiz/questions`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/quiz/history`, { headers: { Authorization: `Bearer ${token}` } })
      ])
      if (qRes.ok) {
        const data = await qRes.json()
        setQuestions(data.questions || [])
        setPhase(data.phase || 1)
      }
      if (hRes.ok) setHistory(await hRes.json())
    } catch { navigate('/login') }
    setLoading(false)
  }

  const fetchHistory = async () => {
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`${API}/quiz/history`, { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) setHistory(await res.json())
    } catch { }
  }

  const fetchAnalytics = async () => {
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`${API}/quiz/analytics`, { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) setAnalytics(await res.json())
    } catch { }
  }

  const goToHistory = async () => {
    await Promise.all([fetchAnalytics(), fetchHistory()])
    setView('history')
  }

  const handlePhase1Answer = useCallback((answer) => {
    phase1AnswersRef.current = [...phase1AnswersRef.current, answer]
    const next = currentIndex + 1
    if (next < questions.length) {
      setCurrentIndex(next)
    } else {
      setView('transition')
      loadPhase2()
    }
  }, [currentIndex, questions.length])

  const loadPhase2 = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/quiz/phase1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ answers: phase1AnswersRef.current })
      })
      if (!res.ok) throw new Error('Phase 1 failed')
      const data = await res.json()
      setDetectedDimensions(data.detectedDimensions || [])
      setQuestions(data.questions || [])
      setPhase(2)
      setCurrentIndex(0)

      setTimeout(() => {
        setView('quiz')
      }, 2800)
    } catch {
      setView('welcome')
    }
  }

  const handlePhase2Answer = useCallback((answer) => {
    phase2AnswersRef.current = [...phase2AnswersRef.current, answer]
    const next = currentIndex + 1
    if (next < questions.length) {
      setCurrentIndex(next)
    } else {
      submitFinalRef.current()
    }
  }, [currentIndex, questions.length])

  const submitFinal = useCallback(async () => {
    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          phase1Answers: phase1AnswersRef.current,
          phase2Answers: phase2AnswersRef.current,
          detectedDimensions
        })
      })
      if (!res.ok) {
        const errBody = await res.text()
        console.error('Submit failed:', res.status, errBody)
        throw new Error('Submit failed')
      }
      const data = await res.json()
      setResults(data)
      setView('results')
      fetchAnalytics()
      fetchHistory()
    } catch (err) {
      console.error('Quiz submit error:', err)
      setView('welcome')
    }
    setSubmitting(false)
  }, [detectedDimensions])

  submitFinalRef.current = submitFinal

  const startQuiz = useCallback(() => {
    phase1AnswersRef.current = []
    phase2AnswersRef.current = []
    setCurrentIndex(0)
    setResults(null)
    setPhase(1)
    setDetectedDimensions([])
    setLoading(true)
    setView('quiz')
    const token = localStorage.getItem('token')
    fetch(`${API}/quiz/questions`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { setQuestions(d.questions || []); setPhase(d.phase || 1); setLoading(false) })
      .catch(() => { setView('welcome'); setLoading(false) })
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const currentHandler = phase === 1 ? handlePhase1Answer : handlePhase2Answer

  const handlePhase2AnswerWithDims = useCallback((answer) => {
    const question = questions[currentIndex]
    if (question && question.dimensions) {
      answer.dimensions = question.dimensions
    }
    handlePhase2Answer(answer)
  }, [currentIndex, questions, handlePhase2Answer])

  const activeHandler = phase === 1 ? handlePhase1Answer : handlePhase2AnswerWithDims

  if (loading && view === 'welcome') return (
    <div className="quiz-page">
      <PageLoader text="Loading quiz" />
    </div>
  )

  return (
    <div className="quiz-page">
      <nav className="quiz-nav">
        <div className="quiz-nav-left">
          <Link to="/home" className="quiz-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="quiz-nav-right">
          <Link to="/home" className="nav-link">Home</Link>
          <Link to="/careers" className="nav-link">Explore</Link>
          <Link to="/resources" className="nav-link">Resources</Link>
          <Link to="/quiz" className="nav-link active-link">Quiz</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          <div className="nav-divider"></div>
          {user && <div className="user-avatar-sm">{user.firstName[0]}{user.lastName[0]}</div>}
          <button className="logout-btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="quiz-main">
        {view === 'welcome' && (
          <WelcomeView onStart={startQuiz} history={history} onHistory={goToHistory} />
        )}
        {view === 'quiz' && !loading && questions.length > 0 && (
          <QuizView
            questions={questions}
            currentIndex={currentIndex}
            phase={phase}
            onAnswer={activeHandler}
            submitting={submitting}
          />
        )}
        {view === 'transition' && (
          <TransitionView dimensions={detectedDimensions} />
        )}
        {view === 'results' && results && (
          <ResultsView results={results} onRetake={startQuiz} onHistory={goToHistory} />
        )}
        {view === 'history' && (
          <HistoryView analytics={analytics} history={history} onBack={() => setView('welcome')} onRetake={startQuiz} />
        )}
      </main>
    </div>
  )
}

function WelcomeView({ onStart, history, onHistory }) {
  const hasHistory = history.length > 0
  return (
    <div className="welcome-view">
      <div className="welcome-card">
        <div className="welcome-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h1>Career Interest Quiz</h1>
        <p>Discover careers that genuinely fit who you are. The quiz adapts to your answers in real time.</p>
        <div className="welcome-steps">
          <div className="welcome-step">
            <span className="step-num">1</span>
            <div>
              <strong>Quick Discovery</strong>
              <span>6 broad questions about your interests</span>
            </div>
          </div>
          <div className="welcome-step">
            <span className="step-num">2</span>
            <div>
              <strong>Deep Dive</strong>
              <span>Tailored questions based on your profile</span>
            </div>
          </div>
          <div className="welcome-step">
            <span className="step-num">3</span>
            <div>
              <strong>Your Results</strong>
              <span>Personalized career recommendations</span>
            </div>
          </div>
        </div>
        <button className="start-btn" onClick={onStart}>Begin Quiz</button>
        {hasHistory && (
          <button className="history-link-btn" onClick={onHistory}>
            View your history ({history.length} quizzes)
          </button>
        )}
      </div>
    </div>
  )
}

function QuizView({ questions, currentIndex, phase, onAnswer, submitting }) {
  const question = questions[currentIndex]
  if (!question) return null
  const progress = ((currentIndex) / questions.length) * 100

  if (submitting) {
    return (
      <div className="quiz-active">
        <div className="quiz-processing">
          <Spinner size={36} />
          <p>Building your career profile&hellip;</p>
        </div>
      </div>
    )
  }

  const phaseLabel = phase === 1 ? 'Discovery' : 'Deep Dive'
  const phaseTypeClass = phase === 1 ? 'type-mcq' : 'type-slider'

  return (
    <div className="quiz-active" key={`${phase}-${currentIndex}`}>
      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: `${progress}%` }}></div>
      </div>
      <div className="quiz-step-info">
        <span className="step-count">{currentIndex + 1} / {questions.length}</span>
        <span className={`step-type ${phaseTypeClass}`}>{phaseLabel}</span>
      </div>
      <div className="question-card">
        {phase === 2 && currentIndex === 0 && (
          <div className="ai-message">
            <span className="ai-dot"></span>
            Based on your initial answers, let's explore deeper.
          </div>
        )}
        <h2 className="question-text">{question.question}</h2>
        {question.type === 'mcq' && (
          <div className="mcq-options">
            {question.options.map((opt, i) => (
              <MCQOption key={i} option={opt} index={i} onSelect={() => onAnswer({ questionId: question.id, selectedOption: opt.text, dimensions: opt.dimensions || {} })} />
            ))}
          </div>
        )}
        {question.type === 'slider' && (
          <SliderInput question={question} onSubmit={(val) => onAnswer({ questionId: question.id, value: val })} />
        )}
        {question.type === 'likert' && (
          <LikertInput question={question} onSubmit={(val) => onAnswer({ questionId: question.id, value: val })} />
        )}
      </div>
    </div>
  )
}

function MCQOption({ option, index, onSelect }) {
  const [selected, setSelected] = useState(false)

  const handleClick = () => {
    if (selected) return
    setSelected(true)
    setTimeout(onSelect, 350)
  }

  return (
    <button
      className={`mcq-option ${selected ? 'selected' : ''}`}
      onClick={handleClick}
      disabled={selected}
    >
      <span className="option-letter">{String.fromCharCode(65 + index)}</span>
      <span className="option-text">{option.text}</span>
    </button>
  )
}

function SliderInput({ question, onSubmit }) {
  const [value, setValue] = useState(5)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    if (submitted) return
    setSubmitted(true)
    setTimeout(() => onSubmit(value), 300)
  }

  return (
    <>
      <div className="slider-container">
        <div className="slider-labels">
          <span>{question.leftLabel}</span>
          <span>{question.rightLabel}</span>
        </div>
        <div className="slider-track-wrapper">
          <input
            type="range"
            className={`quiz-slider ${submitted ? 'submitted' : ''}`}
            min={question.min}
            max={question.max}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
          />
          <div className="slider-value">{value}</div>
        </div>
        <div className="slider-scale">
          {Array.from({ length: question.max - question.min + 1 }, (_, i) => (
            <span key={i} className={i + question.min === value ? 'active' : ''}>{i + question.min}</span>
          ))}
        </div>
      </div>
      <button className={`submit-slider-btn ${submitted ? 'submitted' : ''}`} onClick={handleSubmit} disabled={submitted}>
        {submitted ? 'Recorded' : 'Confirm'}
      </button>
    </>
  )
}

function LikertInput({ question, onSubmit }) {
  const [selected, setSelected] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    if (selected === null || submitted) return
    setSubmitted(true)
    setTimeout(() => onSubmit(selected + 1), 300)
  }

  return (
    <>
      <div className="likert-container">
        <div className="likert-options">
          {question.options.map((opt, i) => (
            <button
              key={i}
              className={`likert-option ${selected === i ? 'selected' : ''} ${submitted && selected === i ? 'confirmed' : ''} ${submitted && selected !== i ? 'dimmed' : ''}`}
              onClick={() => { if (!submitted) setSelected(i) }}
              disabled={submitted}
            >
              <span className="likert-dot"></span>
              <span className="likert-label">{opt}</span>
            </button>
          ))}
        </div>
        <div className="likert-scale-numbers">
          {question.options.map((_, i) => (
            <span key={i} className={selected === i ? 'active' : ''}>{i + 1}</span>
          ))}
        </div>
      </div>
      <button className={`submit-slider-btn ${submitted ? 'submitted' : ''}`} onClick={handleSubmit} disabled={selected === null || submitted}>
        {submitted ? 'Recorded' : 'Confirm'}
      </button>
    </>
  )
}

function TransitionView({ dimensions }) {
  const dimNames = dimensions.map(d => dimensionLabels[d] || d)
  return (
    <div className="transition-view">
      <div className="transition-card">
        <div className="transition-spinner">
          <div className="processing-spinner"></div>
        </div>
        <h2>Analyzing your responses&hellip;</h2>
        <p className="transition-dims">
          Detected strengths: <strong>{dimNames.join(', ')}</strong>
        </p>
        <p className="transition-sub">Preparing personalized follow-up questions</p>
      </div>
    </div>
  )
}

function ResultsView({ results, onRetake, onHistory }) {
  return (
    <div className="results-view">
      <div className="results-hero">
        <div className="score-ring">
          <svg viewBox="0 0 80 80" className="score-svg">
            <circle cx="40" cy="40" r="34" className="score-track" />
            <circle cx="40" cy="40" r="34" className="score-fill" style={{ strokeDashoffset: 213.6 - (213.6 * (results.score || 0) / 100) }} />
          </svg>
          <span className="score-pct">{results.score || 0}%</span>
        </div>
        <div className="results-summary">
          <h1>Your Career Profile</h1>
          <p className="top-match">Top match: <strong>{results.topCategory}</strong></p>
          <p className="top-dim">Strongest dimension: <strong>{dimensionLabels[results.topDimension] || results.topDimension}</strong></p>
        </div>
      </div>

      {results.profileSummary && (
        <div className="results-section profile-summary-section">
          <div className="ai-message result-ai">
            <span className="ai-dot"></span>
            {results.profileSummary}
          </div>
        </div>
      )}

      {results.dimensionBreakdown && results.dimensionBreakdown.length > 0 && (
        <div className="results-section">
          <h2>Your Dimension Profile</h2>
          <div className="dimension-bars">
            {results.dimensionBreakdown.map(d => (
              <div key={d.dimension} className="dim-row">
                <div className="dim-label">
                  <span className="dim-dot" style={{ background: dimensionColors[d.dimension] }}></span>
                  {dimensionLabels[d.dimension] || d.dimension}
                </div>
                <div className="dim-bar-track">
                  <div className="dim-bar-fill" style={{ width: `${d.score}%`, background: dimensionColors[d.dimension] }}></div>
                </div>
                <span className="dim-score">{d.score}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {results.recommendedCareers && results.recommendedCareers.length > 0 && (
        <div className="results-section">
          <h2>Recommended Careers</h2>
          <div className="career-suggestions">
            {results.recommendedCareers.map((career, i) => (
              <div key={i} className="suggestion-item">
                <span className="suggestion-rank">{i + 1}</span>
                <div className="suggestion-content">
                  <span className="suggestion-title">{typeof career === 'string' ? career : career.title}</span>
                  {typeof career === 'object' && career.reasoning && (
                    <span className="suggestion-reasoning">{career.reasoning}</span>
                  )}
                  {typeof career === 'object' && career.salaryRange && (
                    <span className="suggestion-salary">{career.salaryRange}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="results-actions">
        <button className="retake-btn" onClick={onRetake}>Retake Quiz</button>
        <button className="history-btn" onClick={onHistory}>View History</button>
      </div>
    </div>
  )
}

function HistoryView({ analytics, history, onBack, onRetake }) {
  const hasHistory = history && history.length > 0
  const hasAnalytics = analytics && analytics.totalAttempts > 0
  return (
    <div className="history-view">
      <div className="history-header">
        <button className="back-link" onClick={onBack}>&larr; Back</button>
        <h1>Quiz History</h1>
      </div>
      {hasAnalytics && (
        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-val">{analytics.totalAttempts}</span>
            <span className="stat-lbl">Quizzes Taken</span>
          </div>
          <div className="stat-box">
            <span className="stat-val">{analytics.avgScore}%</span>
            <span className="stat-lbl">Avg Score</span>
          </div>
          {analytics.improvement !== null && (
            <div className="stat-box">
              <span className={`stat-val ${analytics.improvement >= 0 ? 'positive' : 'negative'}`}>
                {analytics.improvement >= 0 ? '+' : ''}{analytics.improvement}%
              </span>
              <span className="stat-lbl">vs Last Quiz</span>
            </div>
          )}
          {analytics.topDimension && (
            <div className="stat-box">
              <span className="stat-val">{dimensionLabels[analytics.topDimension]}</span>
              <span className="stat-lbl">Top Dimension</span>
            </div>
          )}
        </div>
      )}
      {hasAnalytics && analytics.trend && analytics.trend.length > 1 && (
        <div className="trend-section">
          <h2>Score Trend</h2>
          <div className="trend-chart">
            {analytics.trend.map((t, i) => (
              <div key={i} className="trend-bar-wrapper">
                <div className="trend-bar" style={{ height: `${t.score}%` }}>
                  <span className="trend-val">{t.score}</span>
                </div>
                <span className="trend-label">{new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {hasAnalytics && analytics.avgDimensions && Object.keys(analytics.avgDimensions).length > 0 && (
        <div className="avg-dims-section">
          <h2>Average Dimension Profile</h2>
          <div className="dimension-bars">
            {Object.entries(analytics.avgDimensions).map(([dim, score]) => (
              <div key={dim} className="dim-row">
                <div className="dim-label">
                  <span className="dim-dot" style={{ background: dimensionColors[dim] }}></span>
                  {dimensionLabels[dim]}
                </div>
                <div className="dim-bar-track">
                  <div className="dim-bar-fill" style={{ width: `${score}%`, background: dimensionColors[dim] }}></div>
                </div>
                <span className="dim-score">{score}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {hasHistory ? (
        <div className="history-list">
          <h2>Past Quizzes</h2>
          {history.map((q, i) => (
            <div key={q._id || i} className="history-item">
              <div className="history-item-left">
                <span className="history-score">{q.score}%</span>
                <div>
                  <span className="history-category">{q.topCategory}</span>
                  <span className="history-date">{new Date(q.completedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <span className="history-careers">{q.recommendedCareers?.slice(0, 2).join(', ')}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-history">
          <p>No quiz history yet.</p>
          <button className="retake-btn" onClick={onRetake}>Take the Quiz</button>
        </div>
      )}
    </div>
  )
}

export default Quiz