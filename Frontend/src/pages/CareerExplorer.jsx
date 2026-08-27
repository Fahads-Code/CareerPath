import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { PageLoader } from '../components/Loader'
import './CareerExplorer.css'
import { API_URL } from '../config'

const CATEGORIES = ['All', 'Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services']

function CareerExplorer() {
  const navigate = useNavigate()
  const [careers, setCareers] = useState([])
  const [bookmarkedIds, setBookmarkedIds] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token || !userData) {
      navigate('/login')
      return
    }
    setUser(JSON.parse(userData))
    fetchCareers(token)
  }, [navigate])

  const fetchCareers = async (token) => {
    try {
      const res = await fetch(`${API_URL}/careers`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setCareers(data.careers || data)
      setBookmarkedIds((data.bookmarkedIds || []).map(id => id.toString()))
    } catch (err) {
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  const toggleBookmark = async (careerId) => {
    const token = localStorage.getItem('token')
    try {
      await fetch(`${API_URL}/bookmarks/${careerId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      setBookmarkedIds(prev =>
        prev.includes(careerId)
          ? prev.filter(id => id !== careerId)
          : [...prev, careerId]
      )
    } catch (err) { }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const filteredCareers = careers.filter(career => {
    const matchesSearch = career.title.toLowerCase().includes(search.toLowerCase()) ||
      career.category.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = activeCategory === 'All' || career.category === activeCategory
    return matchesSearch && matchesCategory
  })

  if (loading) return <PageLoader text="Loading careers" />

  return (
    <div className="career-explorer">
      <nav className="explorer-nav">
        <div className="explorer-nav-left">
          <Link to="/home" className="nav-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="explorer-nav-right">
          <Link to="/home" className="nav-link">Home</Link>
          <Link to="/careers" className="nav-link active-link">Explore</Link>
          <Link to="/resources" className="nav-link">Resources</Link>
          <Link to="/quiz" className="nav-link">Quiz</Link>
          <Link to="/success-stories" className="nav-link">Stories</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          <div className="nav-divider"></div>
          {user && <div className="user-avatar-sm">{user.firstName[0]}{user.lastName[0]}</div>}
          <button className="logout-btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="explorer-main">
        <div className="explorer-header">
          <h1>Explore Careers</h1>
          <p>Browse our library of career paths and find the right fit for you.</p>
        </div>

        <div className="search-row">
          <div className="search-wrapper">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="search-bar"
              placeholder="Search by title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="result-count">{filteredCareers.length} careers</span>
        </div>

        <div className="category-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredCareers.length === 0 ? (
          <div className="no-results">
            <p>No careers match your current filters.</p>
          </div>
        ) : (
          <div className="career-grid">
            {filteredCareers.map(career => (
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
                    className={`bookmark-btn ${bookmarkedIds.includes(career._id) ? 'active' : ''}`}
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(career._id); }}
                  >
                    {bookmarkedIds.includes(career._id) ? '\u2665' : '\u2661'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default CareerExplorer