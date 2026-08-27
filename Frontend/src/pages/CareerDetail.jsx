import { useEffect, useState, useRef } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { PageLoader } from '../components/Loader'
import './CareerDetail.css'

function CareerDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [career, setCareer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [user, setUser] = useState(null)
  const viewLogged = useRef(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token || !userData) {
      navigate('/login')
      return
    }
    setUser(JSON.parse(userData))
    fetchCareer(token)
    if (!viewLogged.current) {
      viewLogged.current = true
      logView(token)
    }
  }, [id, navigate])

  const fetchCareer = async (token) => {
    try {
      const res = await fetch(`http://localhost:5000/api/careers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Not found')
      const data = await res.json()
      setCareer(data)
    } catch (err) {
      setError('Career not found.')
    } finally {
      setLoading(false)
    }
  }

  const logView = async (token) => {
    try {
      await fetch(`http://localhost:5000/api/careers/${id}/view`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
    } catch (err) { }
  }

  const toggleBookmark = async () => {
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`http://localhost:5000/api/bookmarks/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setIsBookmarked(data.bookmarked)
    } catch (err) { }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (loading) return <PageLoader text="Loading career details" />
  if (error) return (
    <div className="detail-error-page">
      <div className="detail-error-card">
        <p>{error}</p>
        <Link to="/careers" className="detail-back-link">Back to Explore</Link>
      </div>
    </div>
  )
  if (!career) return null

  return (
    <div className="career-detail">
      <nav className="detail-nav">
        <div className="detail-nav-left">
          <Link to="/home" className="nav-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="detail-nav-right">
          <Link to="/home" className="nav-link">Home</Link>
          <Link to="/careers" className="nav-link">Explore</Link>
          <Link to="/resources" className="nav-link">Resources</Link>
          <Link to="/quiz" className="nav-link">Quiz</Link>
          <Link to="/success-stories" className="nav-link">Stories</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          <div className="nav-divider"></div>
          {user && <div className="user-avatar-sm">{user.firstName[0]}{user.lastName[0]}</div>}
          <button className="logout-btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="detail-main">
        <Link to="/careers" className="back-breadcrumb">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Explore
        </Link>

        <div className="detail-hero">
          <div className="detail-hero-left">
            <span className="detail-icon" dangerouslySetInnerHTML={{ __html: career.icon }} />
            <div className="detail-hero-text">
              <div className="detail-title-row">
                <h1>{career.title}</h1>
                <span className={`demand-badge ${career.demandLevel.toLowerCase()}`}>{career.demandLevel} Demand</span>
              </div>
              <div className="detail-meta">
                <span className="detail-category">{career.category}</span>
                {career.trending && <span className="trending-tag">Trending</span>}
              </div>
            </div>
          </div>
          <div className="detail-hero-actions">
            <button className={`detail-bookmark-btn ${isBookmarked ? 'active' : ''}`} onClick={toggleBookmark}>
              {isBookmarked ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              )}
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-main-content">
            <div className="detail-card">
              <h2>About this career</h2>
              <p className="detail-description">{career.description}</p>
            </div>

            {career.skillsRequired && career.skillsRequired.length > 0 && (
              <div className="detail-card">
                <h2>Skills Required</h2>
                <div className="skills-grid">
                  {career.skillsRequired.map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="detail-sidebar">
            <div className="detail-card info-card">
              <h3>Quick Info</h3>
              <div className="info-rows">
                <div className="info-row">
                  <span className="info-label">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                    Salary Range
                  </span>
                  <span className="info-value salary">{career.salaryRange}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                    </svg>
                    Demand Level
                  </span>
                  <span className={`info-value demand-badge ${career.demandLevel.toLowerCase()}`}>{career.demandLevel}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    Rating
                  </span>
                  <span className="info-value">{career.avgRating} / 5</span>
                </div>
                <div className="info-row">
                  <span className="info-label">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    Category
                  </span>
                  <span className="info-value">{career.category}</span>
                </div>
              </div>
            </div>

            <div className="detail-card action-card">
              <Link to="/careers" className="action-btn secondary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                Explore More Careers
              </Link>
              <Link to="/quiz" className="action-btn primary">
                Take Career Quiz
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default CareerDetail
