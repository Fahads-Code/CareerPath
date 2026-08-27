import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { PageLoader } from '../components/Loader'
import './SuccessStories.css'
import { API_URL as API } from '../config'

const DOMAINS = ['All', 'Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services', 'Finance', 'Marketing']

function SuccessStories() {
  const navigate = useNavigate()
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [activeDomain, setActiveDomain] = useState('All')
  const [domains, setDomains] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [formSuccess, setFormSuccess] = useState('')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({
    title: '',
    content: '',
    domain: '',
    education: '',
    challenges: '',
    outcome: '',
    currentRole: '',
    yearsExp: 0
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token || !userData) { navigate('/login'); return }
    setUser(JSON.parse(userData))
    fetchStories(token)
  }, [navigate])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) fetchStories(token, activeDomain)
  }, [activeDomain])

  const fetchStories = async (token, domain) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (domain && domain !== 'All') params.set('domain', domain)
      const res = await fetch(`${API}/feedback/success-stories?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setStories(data.stories)
      if (data.domains) setDomains(data.domains)
    } catch (err) {
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setFormError('')
  }

  const handleSubmitStory = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim() || !form.education.trim() || !form.challenges.trim() || !form.outcome.trim()) {
      setFormError('Please fill in all required fields.')
      return
    }
    setFormLoading(true)
    setFormError('')
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, type: 'success_story' })
      })
      if (!res.ok) throw new Error('Failed')
      setFormSuccess('Your success story has been submitted! It will be published after admin approval.')
      setForm({ title: '', content: '', domain: '', education: '', challenges: '', outcome: '', currentRole: '', yearsExp: 0 })
      setTimeout(() => { setShowForm(false); setFormSuccess('') }, 2500)
    } catch (err) {
      setFormError('Something went wrong. Please try again.')
    } finally {
      setFormLoading(false)
    }
  }

  const getInitials = (story) => {
    if (story.userId?.firstName) return story.userId.firstName[0] + story.userId.lastName[0]
    return 'U'
  }

  if (loading) return <PageLoader text="Loading success stories" />

  return (
    <div className="ss-page">
      <nav className="ss-nav">
        <div className="ss-nav-left">
          <Link to="/home" className="ss-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="ss-nav-right">
          <Link to="/home" className="ss-nav-link">Home</Link>
          <Link to="/careers" className="ss-nav-link">Explore</Link>
          <Link to="/resources" className="ss-nav-link">Resources</Link>
          <Link to="/quiz" className="ss-nav-link">Quiz</Link>
          <Link to="/success-stories" className="ss-nav-link active">Stories</Link>
          <Link to="/profile" className="ss-nav-link">Profile</Link>
          <div className="ss-nav-divider"></div>
          {user?.role === 'admin' && <Link to="/admin" className="ss-nav-link" style={{ color: 'var(--gold)' }}>Admin</Link>}
          <div className="ss-avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
          <button className="ss-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="ss-main">
        <section className="ss-hero">
          <div className="ss-hero-content">
            <h1>Success Stories</h1>
            <p>Inspiring journeys from education to career success. Real stories from real people who turned challenges into triumphs.</p>
            <button className="ss-submit-btn" onClick={() => { if (!user) { navigate('/login'); return } setShowForm(true) }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Share Your Story
            </button>
          </div>
        </section>

        <section className="ss-filters">
          <div className="ss-domain-pills">
            {DOMAINS.map(d => (
              <button key={d} className={`ss-pill ${activeDomain === d ? 'active' : ''}`} onClick={() => setActiveDomain(d)}>{d}</button>
            ))}
          </div>
        </section>

        {stories.length === 0 ? (
          <div className="ss-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#c4bfb3" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
            </svg>
            <h3>No stories yet</h3>
            <p>Be the first to share your success story!</p>
            <button className="ss-submit-btn" onClick={() => setShowForm(true)}>Share Your Story</button>
          </div>
        ) : (
          <div className="ss-grid">
            {stories.map(story => (
              <div key={story._id} className={`ss-card ${story.featured ? 'featured' : ''}`}>
                {story.featured && <div className="ss-featured-badge">Featured</div>}
                <div className="ss-card-header">
                  <div className="ss-card-avatar">{getInitials(story)}</div>
                  <div className="ss-card-user">
                    <h4>{story.userId?.firstName} {story.userId?.lastName}</h4>
                    {story.currentRole && <span className="ss-card-role">{story.currentRole}{story.yearsExp ? ` · ${story.yearsExp} years` : ''}</span>}
                  </div>
                  {story.domain && <span className="ss-domain-tag">{story.domain}</span>}
                </div>

                <h3 className="ss-card-title">{story.title}</h3>

                <div className="ss-timeline">
                  <div className="ss-timeline-step">
                    <div className="ss-timeline-dot education">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                    </div>
                    <div className="ss-timeline-content">
                      <span className="ss-timeline-label">Education</span>
                      <p>{story.education}</p>
                    </div>
                  </div>
                  <div className="ss-timeline-step">
                    <div className="ss-timeline-dot challenges">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    </div>
                    <div className="ss-timeline-content">
                      <span className="ss-timeline-label">Challenges</span>
                      <p>{story.challenges}</p>
                    </div>
                  </div>
                  <div className="ss-timeline-step">
                    <div className="ss-timeline-dot outcome">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <div className="ss-timeline-content">
                      <span className="ss-timeline-label">Outcome</span>
                      <p>{story.outcome}</p>
                    </div>
                  </div>
                </div>

                {story.content && <p className="ss-card-story">{story.content}</p>}

                <div className="ss-card-footer">
                  <span className="ss-card-date">{new Date(story.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <div className="ss-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="ss-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ss-modal-header">
              <h2>Share Your Success Story</h2>
              <button className="ss-modal-close" onClick={() => setShowForm(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {formSuccess ? (
              <div className="ss-modal-success">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2ecc71" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <p>{formSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitStory} className="ss-modal-form">
                {formError && <div className="ss-form-error">{formError}</div>}

                <div className="ss-form-row">
                  <div className="ss-form-group">
                    <label>Title *</label>
                    <input type="text" name="title" placeholder="e.g. From Campus to CEO" value={form.title} onChange={handleFormChange} required />
                  </div>
                  <div className="ss-form-group">
                    <label>Domain</label>
                    <select name="domain" value={form.domain} onChange={handleFormChange}>
                      <option value="">Select domain</option>
                      {DOMAINS.filter(d => d !== 'All').map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div className="ss-form-row">
                  <div className="ss-form-group">
                    <label>Current Role</label>
                    <input type="text" name="currentRole" placeholder="e.g. Software Engineer at Google" value={form.currentRole} onChange={handleFormChange} />
                  </div>
                  <div className="ss-form-group" style={{ flex: '0 0 120px' }}>
                    <label>Years of Experience</label>
                    <input type="number" name="yearsExp" min="0" value={form.yearsExp} onChange={handleFormChange} />
                  </div>
                </div>

                <div className="ss-form-group">
                  <label>Education Background *</label>
                  <textarea name="education" rows="2" placeholder="Your educational journey..." value={form.education} onChange={handleFormChange} required />
                </div>

                <div className="ss-form-group">
                  <label>Challenges You Faced *</label>
                  <textarea name="challenges" rows="2" placeholder="What obstacles did you overcome?" value={form.challenges} onChange={handleFormChange} required />
                </div>

                <div className="ss-form-group">
                  <label>Outcome & Achievement *</label>
                  <textarea name="outcome" rows="2" placeholder="Where are you now?" value={form.outcome} onChange={handleFormChange} required />
                </div>

                <div className="ss-form-group">
                  <label>Your Full Story (optional)</label>
                  <textarea name="content" rows="3" placeholder="Share any additional details about your journey..." value={form.content} onChange={handleFormChange} />
                </div>

                <div className="ss-form-actions">
                  <button type="button" className="ss-cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="ss-submit-btn" disabled={formLoading}>
                    {formLoading ? 'Submitting...' : 'Submit Story'}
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

export default SuccessStories
