import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { PageLoader } from '../components/Loader'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showFeedback, setShowFeedback] = useState(false)
  const [fbForm, setFbForm] = useState({ title: '', content: '', rating: 5, category: 'general' })
  const [fbLoading, setFbLoading] = useState(false)
  const [fbSuccess, setFbSuccess] = useState('')
  const [fbError, setFbError] = useState('')
  const [myFeedback, setMyFeedback] = useState([])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }
    fetchDashboard(token)
  }, [navigate])

  const fetchDashboard = async (token) => {
    try {
      const res = await fetch('http://localhost:5000/api/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed')
      const result = await res.json()
      setData(result)
      fetchMyFeedback(token)
    } catch (err) {
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  const fetchMyFeedback = async (token) => {
    try {
      const res = await fetch('http://localhost:5000/api/feedback/my-feedback', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setMyFeedback(data)
      }
    } catch (err) {}
  }

  const toggleBookmark = async (careerId) => {
    const token = localStorage.getItem('token')
    try {
      await fetch(`http://localhost:5000/api/bookmarks/${careerId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchDashboard(token)
    } catch (err) { }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault()
    if (!fbForm.title.trim() || !fbForm.content.trim()) {
      setFbError('Please fill in all fields.')
      return
    }
    setFbLoading(true)
    setFbError('')
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...fbForm, type: 'feedback' })
      })
      if (!res.ok) throw new Error('Failed')
      setFbSuccess('Thank you! Your feedback has been submitted.')
      setFbForm({ title: '', content: '', rating: 5, category: 'general' })
      fetchMyFeedback(localStorage.getItem('token'))
      setTimeout(() => { setShowFeedback(false); setFbSuccess('') }, 2000)
    } catch (err) {
      setFbError('Something went wrong. Please try again.')
    } finally {
      setFbLoading(false)
    }
  }

  if (loading) return <PageLoader text="Loading dashboard" />
  if (!data) return null

  const isBookmarked = (careerId) => {
    return data.bookmarkedCareers.some(b => b._id === careerId)
  }

  const activityIcon = (type) => {
    if (type === 'career_view') return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    )
    if (type === 'quiz_taken') return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
    )
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    )
  }

  return (
    <div className="dashboard">
      <nav className="dash-nav">
        <div className="dash-nav-left">
          <Link to="/home" className="nav-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="dash-nav-right">
          <Link to="/home" className="nav-link active-link">Home</Link>
          <Link to="/careers" className="nav-link">Explore</Link>
          <Link to="/resources" className="nav-link">Resources</Link>
          <Link to="/quiz" className="nav-link">Quiz</Link>
          <Link to="/success-stories" className="nav-link">Stories</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          <div className="nav-divider"></div>
          {data.user.role === 'admin' && <Link to="/admin" className="nav-link" style={{ color: 'var(--gold)' }}>Admin</Link>}
          <div className="user-avatar-sm">{data.user.firstName[0]}{data.user.lastName[0]}</div>
          <button className="logout-btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="dash-main">
        <section className="greeting-section">
          <div className="greeting-text">
            <h1>Good {data.greeting.toLowerCase()}, {data.user.firstName}</h1>
            <p>Here's what's happening with your career journey today.</p>
          </div>
          <div className="stats-row">
            <div className="stat-card stat-careers">
              <span className="stat-label">Careers Explored</span>
              <span className="stat-number">{data.stats.careersExplored}</span>
            </div>
            <div className="stat-card stat-quizzes">
              <span className="stat-label">Quizzes Taken</span>
              <span className="stat-number">{data.stats.quizzesCompleted}</span>
            </div>
            <div className="stat-card stat-bookmarks">
              <span className="stat-label">Bookmarks</span>
              <span className="stat-number">{data.stats.bookmarks}</span>
            </div>
          </div>
        </section>

        <section className="dash-section">
          <div className="section-head">
            <h2>Trending Careers</h2>
            <Link to="/careers" className="see-all">View all</Link>
          </div>
          <div className="career-grid">
            {data.trendingCareers.map(career => (
              <div key={career._id} className="career-card" onClick={() => navigate(`/careers/${career._id}`)}>
                <div className="career-card-top">
                  <span className="career-icon" dangerouslySetInnerHTML={{ __html: career.icon }} />
                  <span className={`demand-badge ${career.demandLevel.toLowerCase()}`}>{career.demandLevel}</span>
                </div>
                <h3>{career.title}</h3>
                <p className="career-category">{career.category}</p>
                <div className="career-card-bottom">
                  <p className="career-salary">{career.salaryRange}</p>
                  <button
                    className={`bookmark-btn ${isBookmarked(career._id) ? 'active' : ''}`}
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(career._id); }}
                  >
                    {isBookmarked(career._id) ? '\u2665' : '\u2661'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dash-section">
          <div className="section-head">
            <h2>Top Picks for You</h2>
          </div>
          {data.user.skills?.length === 0 && data.user.interests?.length === 0 && !data.latestQuiz ? (
            <div className="empty-state">
              <p>Get personalized recommendations by completing your <Link to="/profile">profile</Link> or taking the <Link to="/quiz">Career Quiz</Link>.</p>
            </div>
          ) : (
            <div className="career-grid">
              {data.recommendedForYou.map(career => (
                <div key={career._id} className="career-card recommended" onClick={() => navigate(`/careers/${career._id}`)}>
                  <div className="career-card-top">
                    <span className="career-icon" dangerouslySetInnerHTML={{ __html: career.icon }} />
                    <span className="match-badge">Match</span>
                  </div>
                  <h3>{career.title}</h3>
                  <p className="career-category">{career.category}</p>
                  <div className="career-card-bottom">
                    <p className="career-salary">{career.salaryRange}</p>
                    <button
                      className={`bookmark-btn ${isBookmarked(career._id) ? 'active' : ''}`}
                      onClick={(e) => { e.stopPropagation(); toggleBookmark(career._id); }}
                    >
                      {isBookmarked(career._id) ? '\u2665' : '\u2661'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="dash-two-col">
          <section className="dash-section">
            <div className="section-head">
              <h2>Recent Activity</h2>
            </div>
            {data.recentActivity.length === 0 ? (
              <div className="empty-state"><p>No activity yet. Start exploring careers!</p></div>
            ) : (
              <div className="activity-list">
                {data.recentActivity.map(act => (
                  <div key={act._id} className="activity-item">
                    <div className={`activity-icon ${act.type}`}>
                      {activityIcon(act.type)}
                    </div>
                    <div className="activity-content">
                      <p>{act.description}</p>
                      <span className="activity-time">{new Date(act.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="dash-section">
            <div className="section-head">
              <h2>Quiz Results</h2>
            </div>
            {data.latestQuiz ? (
              <>
                <div className="quiz-result-card">
                  <div className="quiz-score-ring">
                    <svg viewBox="0 0 72 72" className="score-svg">
                      <circle cx="36" cy="36" r="30" className="score-track" />
                      <circle cx="36" cy="36" r="30" className="score-fill" style={{ strokeDashoffset: 188.5 - (188.5 * data.latestQuiz.score / 100) }} />
                    </svg>
                    <span className="score-text">{data.latestQuiz.score}%</span>
                  </div>
                  <div className="quiz-result-info">
                    <p className="quiz-top-match">Top Match: <strong>{data.latestQuiz.topCategory}</strong></p>
                    <p className="quiz-recs">{data.latestQuiz.recommendedCareers.slice(0, 3).join(' / ')}</p>
                    <p className="quiz-date">{new Date(data.latestQuiz.completedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <Link to="/quiz" className="retake-link">Retake Quiz &rarr;</Link>
              </>
            ) : (
              <div className="empty-quiz">
                <p>Haven't taken the quiz yet?</p>
                <Link to="/quiz" className="take-quiz-btn">Take Career Quiz</Link>
              </div>
            )}
          </section>
        </div>

        {data.bookmarkedCareers.length > 0 && (
          <section className="dash-section">
            <div className="section-head">
              <h2>Bookmarked Careers</h2>
            </div>
            <div className="career-grid">
              {data.bookmarkedCareers.map(career => (
                <div key={career._id} className="career-card bookmarked" onClick={() => navigate(`/careers/${career._id}`)}>
                  <div className="career-card-top">
                    <span className="career-icon" dangerouslySetInnerHTML={{ __html: career.icon }} />
                  </div>
                  <h3>{career.title}</h3>
                  <p className="career-category">{career.category}</p>
                  <div className="career-card-bottom">
                    <p className="career-salary">{career.salaryRange}</p>
                    <button
                      className="bookmark-btn active"
                      onClick={(e) => { e.stopPropagation(); toggleBookmark(career._id); }}
                    >&#9829;</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.videoRecommendations.length > 0 && (
          <section className="dash-section">
            <div className="section-head">
              <h2>Recommended For You</h2>
              <Link to="/resources" className="see-all">View all</Link>
            </div>
            <div className="video-grid">
              {data.videoRecommendations.map((video, i) => (
                <div key={video._id || i} className="video-card" onClick={() => navigate('/resources', { state: { resourceId: video._id } })}>
                  <div className="video-thumb">
                    <img src={video.thumbnail} alt={video.title} />
                    <span className="video-duration">{video.duration}</span>
                    <span className={`video-type-badge type-${video.type}`}>{video.type}</span>
                  </div>
                  <div className="video-info">
                    <p className="video-title">{video.title}</p>
                    <div className="video-meta">
                      <span className="video-category">{video.category}</span>
                      {video.avgRating > 0 && (
                        <span className="video-rating">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="#a9762f" stroke="#a9762f" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                          {video.avgRating}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {myFeedback.length > 0 && (
          <section className="dash-section">
            <div className="section-head">
              <h2>Your Feedback</h2>
            </div>
            <div className="my-feedback-list">
              {myFeedback.slice(0, 5).map(fb => (
                <div key={fb._id} className={`my-feedback-item ${fb.adminReply ? 'has-reply' : ''}`}>
                  <div className="fb-item-header">
                    <span className="fb-item-title">{fb.title}</span>
                    <span className={`fb-item-status status-${fb.status}`}>
                      {fb.status === 'new' && 'New'}
                      {fb.status === 'under_review' && 'Under Review'}
                      {fb.status === 'responded' && 'Responded'}
                      {fb.status === 'resolved' && 'Resolved'}
                    </span>
                  </div>
                  <p className="fb-item-content">{fb.content}</p>
                  {fb.adminReply && (
                    <div className="fb-admin-reply">
                      <div className="fb-reply-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"/></svg>
                        Admin Reply
                      </div>
                      <p>{fb.adminReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <button className="feedback-fab" onClick={() => setShowFeedback(true)} title="Give Feedback">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </button>

      {showFeedback && (
        <div className="fb-modal-overlay" onClick={() => setShowFeedback(false)}>
          <div className="fb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fb-modal-header">
              <h2>Give Feedback</h2>
              <button className="fb-modal-close" onClick={() => setShowFeedback(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {fbSuccess ? (
              <div className="fb-modal-success">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2ecc71" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <p>{fbSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="fb-modal-form">
                {fbError && <div className="fb-form-error">{fbError}</div>}

                <div className="fb-form-group">
                  <label>Title</label>
                  <input type="text" placeholder="e.g. Great platform for career guidance" value={fbForm.title} onChange={(e) => { setFbForm({ ...fbForm, title: e.target.value }); setFbError('') }} required />
                </div>

                <div className="fb-form-group">
                  <label>Category</label>
                  <select value={fbForm.category} onChange={(e) => setFbForm({ ...fbForm, category: e.target.value })}>
                    <option value="general">General</option>
                    <option value="bug_report">Bug Report</option>
                    <option value="feature_request">Feature Request</option>
                    <option value="complaint">Complaint</option>
                  </select>
                </div>

                <div className="fb-form-group">
                  <label>Rating</label>
                  <div className="fb-rating-stars">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button" className={`fb-star ${fbForm.rating >= s ? 'active' : ''}`} onClick={() => setFbForm({ ...fbForm, rating: s })}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill={fbForm.rating >= s ? '#a9762f' : 'none'} stroke="#a9762f" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fb-form-group">
                  <label>Your Feedback</label>
                  <textarea rows="4" placeholder="Tell us what you think about CareerPath..." value={fbForm.content} onChange={(e) => { setFbForm({ ...fbForm, content: e.target.value }); setFbError('') }} required />
                </div>

                <div className="fb-form-actions">
                  <button type="button" className="fb-cancel-btn" onClick={() => setShowFeedback(false)}>Cancel</button>
                  <button type="submit" className="fb-submit-btn" disabled={fbLoading}>
                    {fbLoading ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard