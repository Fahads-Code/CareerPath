import { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { PageLoader } from '../components/Loader'
import './Resources.css'
import { API_URL as API } from '../config'

const TYPES = ['all', 'video', 'podcast', 'explainer']
const CATEGORIES = ['All', 'Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services']
const typeLabels = { all: 'All', video: 'Videos', podcast: 'Podcasts', explainer: 'Explainers' }

function Resources() {
  const navigate = useNavigate()
  const location = useLocation()
  const autoOpened = useRef(false)
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [search, setSearch] = useState('')
  const [activeType, setActiveType] = useState('all')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const [related, setRelated] = useState([])

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token || !userData) { navigate('/login'); return }
    setUser(JSON.parse(userData))
    fetchResources(token)
  }, [navigate])

  useEffect(() => {
    if (autoOpened.current) return
    if (location.state?.resourceId && resources.length > 0) {
      autoOpened.current = true
      const resource = resources.find(r => r._id === location.state.resourceId)
      if (resource) {
        openResource(resource)
        window.history.replaceState({}, document.title)
      }
    }
  }, [location.state, resources])

  const fetchResources = async (token) => {
    try {
      const res = await fetch(`${API}/resources`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setResources(data)
    } catch (err) {
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  const fetchRelated = async (resourceId) => {
    try {
      const res = await fetch(`${API}/resources/${resourceId}/related`)
      if (res.ok) setRelated(await res.json())
    } catch (err) { }
  }

  const openResource = (resource) => {
    setRelated([])
    setSelected(resource)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    fetchRelated(resource._id)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const filtered = resources.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase())
    const matchType = activeType === 'all' || r.type === activeType
    const matchCat = activeCategory === 'All' || r.category === activeCategory
    return matchSearch && matchType && matchCat
  })

  if (loading) return <PageLoader text="Loading resources" />

  return (
    <div className="resources-page">
      <nav className="res-nav">
        <div className="res-nav-left">
          <Link to="/home" className="nav-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="res-nav-right">
          <Link to="/home" className="nav-link">Home</Link>
          <Link to="/careers" className="nav-link">Explore</Link>
          <Link to="/quiz" className="nav-link">Quiz</Link>
          <Link to="/success-stories" className="nav-link">Stories</Link>
          <Link to="/resources" className="nav-link active-link">Resources</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          <div className="nav-divider"></div>
          {user && <div className="user-avatar-sm">{user.firstName[0]}{user.lastName[0]}</div>}
          <button className="logout-btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="res-main">
        {selected ? (
          <ResourcePlayer
            resource={selected}
            related={related}
            onBack={() => setSelected(null)}
            onOpen={openResource}
          />
        ) : (
          <>
            <div className="res-header">
              <h1>Learning Resources</h1>
              <p>Videos, podcasts, and explainers to guide your career journey.</p>
            </div>

            <div className="res-search-row">
              <div className="res-search-wrapper">
                <svg className="res-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  className="res-search-bar"
                  placeholder="Search resources..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <span className="res-count">{filtered.length} resources</span>
            </div>

            <div className="res-type-tabs">
              {TYPES.map(t => (
                <button
                  key={t}
                  className={`res-type-tab ${activeType === t ? 'active' : ''}`}
                  onClick={() => setActiveType(t)}
                >
                  {t === 'video' && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                  {t === 'podcast' && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>}
                  {t === 'explainer' && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
                  {typeLabels[t]}
                </button>
              ))}
            </div>

            <div className="res-category-tabs">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`res-cat-tab ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="res-empty">
                <p>No resources match your filters.</p>
              </div>
            ) : (
              <div className="res-grid">
                {filtered.map(resource => (
                  <div key={resource._id} className="res-card" onClick={() => openResource(resource)}>
                    <div className="res-card-thumb">
                      <img src={resource.thumbnail} alt={resource.title} />
                      <span className="res-card-duration">{resource.duration}</span>
                      <span className={`res-card-type type-${resource.type}`}>
                        {resource.type === 'video' && <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                        {resource.type === 'podcast' && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>}
                        {resource.type === 'explainer' && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
                        {typeLabels[resource.type]}
                      </span>
                    </div>
                    <div className="res-card-body">
                      <h3>{resource.title}</h3>
                      <p className="res-card-desc">{resource.description}</p>
                      <div className="res-card-meta">
                        <span className="res-card-category">{resource.category}</span>
                        <div className="res-card-rating">
                          {resource.avgRating > 0 && (
                            <>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="#a9762f" stroke="#a9762f" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                              <span>{resource.avgRating}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function ResourcePlayer({ resource, related, onBack, onOpen }) {
  const [showTranscript, setShowTranscript] = useState(false)
  const [myRating, setMyRating] = useState({ stars: 0, thumbsUp: null })
  const [resourceState, setResourceState] = useState(resource)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setResourceState(resource)
    setShowTranscript(false)
    setMyRating({ stars: 0, thumbsUp: null })
  }, [resource])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) fetchMyRating(token)
  }, [resource._id])

  const fetchMyRating = async (token) => {
    try {
      const res = await fetch(`${API}/resources/${resource._id}/my-rating`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setMyRating({ stars: data.stars || 0, thumbsUp: data.thumbsUp })
      }
    } catch (err) { }
  }

  const rate = useCallback(async (stars, thumbsUp) => {
    const token = localStorage.getItem('token')
    if (!token || submitting) return
    setSubmitting(true)
    try {
      const body = {}
      if (stars !== undefined) body.stars = stars
      if (thumbsUp !== undefined) body.thumbsUp = thumbsUp
      const res = await fetch(`${API}/resources/${resourceState._id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      })
      if (res.ok) {
        const data = await res.json()
        setMyRating(data.rating)
        setResourceState(prev => ({ ...prev, ...data.resource }))
      }
    } catch (err) { }
    setSubmitting(false)
  }, [resourceState._id, submitting])

  return (
    <div className="player-view">
      <button className="back-breadcrumb" onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
        Back to Resources
      </button>

      <div className="player-layout">
        <div className="player-main">
          <div className="player-embed">
            {resourceState.type === 'podcast' ? (
              <div className="podcast-player">
                <div className="podcast-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="23"/>
                    <line x1="8" y1="23" x2="16" y2="23"/>
                  </svg>
                </div>
                <div className="podcast-controls">
                  <h3>{resourceState.title}</h3>
                  <p>{resourceState.duration}</p>
                  <div className="podcast-progress">
                    <div className="podcast-progress-bar"></div>
                  </div>
                  <div className="podcast-buttons">
                    <button className="podcast-btn">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2"/></svg>
                    </button>
                    <button className="podcast-btn play-btn">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    </button>
                    <button className="podcast-btn">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <iframe
                src={resourceState.url}
                title={resourceState.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="resource-iframe"
              ></iframe>
            )}
          </div>

          <div className="player-info">
            <div className="player-info-top">
              <div>
                <h1>{resourceState.title}</h1>
                <div className="player-meta">
                  <span className={`res-card-type type-${resourceState.type}`}>
                    {typeLabels[resourceState.type]}
                  </span>
                  <span className="player-category">{resourceState.category}</span>
                  <span className="player-duration">{resourceState.duration}</span>
                </div>
              </div>
            </div>

            <RatingSystem
              rating={resourceState.avgRating}
              total={resourceState.totalRatings}
              thumbsUp={resourceState.thumbsUp}
              thumbsDown={resourceState.thumbsDown}
              myStars={myRating.stars}
              myThumbs={myRating.thumbsUp}
              onRateStars={(s) => rate(s, undefined)}
              onRateThumbs={(t) => rate(undefined, t)}
            />

            <p className="player-description">{resourceState.description}</p>

            <div className="transcript-section">
              <button className="transcript-toggle" onClick={() => setShowTranscript(!showTranscript)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
                {showTranscript ? 'Hide Transcript' : 'Show Transcript'}
                <svg className={`transcript-chevron ${showTranscript ? 'open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              {showTranscript && resourceState.transcript && (
                <div className="transcript-content">
                  {resourceState.transcript.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="player-sidebar">
            <h3>Related Resources</h3>
            <div className="related-list">
              {related.map(r => (
                <div key={r._id} className="related-card" onClick={() => onOpen(r)}>
                  <div className="related-thumb">
                    <img src={r.thumbnail} alt={r.title} />
                    <span className="related-duration">{r.duration}</span>
                  </div>
                  <div className="related-info">
                    <h4>{r.title}</h4>
                    <span className="related-category">{r.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function RatingSystem({ rating, total, thumbsUp, thumbsDown, myStars, myThumbs, onRateStars, onRateThumbs }) {
  const [hoverStar, setHoverStar] = useState(0)

  return (
    <div className="rating-system">
      <div className="rating-stars-section">
        <div className="stars-row">
          {[1, 2, 3, 4, 5].map(s => (
            <button
              key={s}
              className={`star-btn ${s <= (hoverStar || myStars) ? 'filled' : ''}`}
              onMouseEnter={() => setHoverStar(s)}
              onMouseLeave={() => setHoverStar(0)}
              onClick={() => onRateStars(s)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={s <= (hoverStar || myStars) ? '#a9762f' : 'none'} stroke="#a9762f" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </button>
          ))}
          <span className="rating-avg">{rating > 0 ? rating : '—'}</span>
          <span className="rating-count">{total > 0 ? `(${total} ratings)` : '(No ratings yet)'}</span>
        </div>
      </div>

      <div className="rating-thumbs-section">
        <button
          className={`thumb-btn thumb-up ${myThumbs === true ? 'active' : ''}`}
          onClick={() => onRateThumbs(myThumbs === true ? null : true)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={myThumbs === true ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"/>
          </svg>
          <span>{thumbsUp || 0}</span>
        </button>
        <button
          className={`thumb-btn thumb-down ${myThumbs === false ? 'active' : ''}`}
          onClick={() => onRateThumbs(myThumbs === false ? null : false)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={myThumbs === false ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3zm7-13h2.67A2.31 2.31 0 0122 4v7a2.31 2.31 0 01-2.33 2H17"/>
          </svg>
          <span>{thumbsDown || 0}</span>
        </button>
      </div>
    </div>
  )
}

export default Resources
