import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Spinner, PageLoader } from '../components/Loader'
import './Profile.css'

function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const [education, setEducation] = useState([])
  const [skills, setSkills] = useState([])
  const [interests, setInterests] = useState([])
  const [workExperience, setWorkExperience] = useState([])
  const [resume, setResume] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [newInterest, setNewInterest] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }
    fetchProfile(token)
  }, [navigate])

  const fetchProfile = async (token) => {
    try {
      const res = await fetch('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to fetch profile')
      const data = await res.json()
      setUser(data)
      setEducation(data.education || [])
      setSkills(data.skills || [])
      setInterests(data.interests || [])
      setWorkExperience(data.workExperience || [])
      setResume(data.resume || '')
    } catch (err) {
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ education, skills, interests, workExperience })
      })
      if (!res.ok) throw new Error('Failed to save')
      setMessage('Profile saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append('resume', file)

    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/profile/resume', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      setResume(data.filename)
      setMessage('Resume uploaded!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage('Failed to upload resume')
    }
  }

  const addEducation = () => {
    setEducation([...education, { degree: '', institution: '', year: '' }])
  }

  const updateEducation = (index, field, value) => {
    const updated = [...education]
    updated[index][field] = value
    setEducation(updated)
  }

  const removeEducation = (index) => {
    setEducation(education.filter((_, i) => i !== index))
  }

  const addWorkExperience = () => {
    setWorkExperience([...workExperience, { company: '', role: '', duration: '', description: '' }])
  }

  const updateWorkExperience = (index, field, value) => {
    const updated = [...workExperience]
    updated[index][field] = value
    setWorkExperience(updated)
  }

  const removeWorkExperience = (index) => {
    setWorkExperience(workExperience.filter((_, i) => i !== index))
  }

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()])
      setNewSkill('')
    }
  }

  const removeSkill = (skill) => {
    setSkills(skills.filter(s => s !== skill))
  }

  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()])
      setNewInterest('')
    }
  }

  const removeInterest = (interest) => {
    setInterests(interests.filter(i => i !== interest))
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (loading) {
    return <PageLoader text="Loading profile" />
  }

  return (
    <div className="profile-page">
      <nav className="profile-nav">
        <div className="profile-nav-left">
          <Link to="/home" className="nav-logo">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#17233D" />
              <path d="M9 27L17 15L23.5 21L31 11" stroke="#B8863B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="31" cy="11" r="2.4" fill="#B8863B" />
            </svg>
            <span>CareerPath</span>
          </Link>
        </div>
        <div className="profile-nav-right">
          <Link to="/home" className="nav-link">Home</Link>
          <Link to="/careers" className="nav-link">Explore</Link>
          <Link to="/resources" className="nav-link">Resources</Link>
          <Link to="/quiz" className="nav-link">Quiz</Link>
          <Link to="/success-stories" className="nav-link">Stories</Link>
          <Link to="/profile" className="nav-link active-link">Profile</Link>
          <div className="nav-divider"></div>
          {user && <div className="user-avatar-sm">{user.firstName[0]}{user.lastName[0]}</div>}
          <button className="logout-btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="profile-main">
        <div className="profile-hero">
          <div className="profile-avatar-lg">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="profile-hero-info">
            <h1>{user?.firstName} {user?.lastName}</h1>
            <p>{user?.email}</p>
            <span className="role-badge">{user?.role}</span>
          </div>
        </div>

        <div className="profile-grid">
          <div className="profile-section">
            <div className="section-head">
              <h2>Education</h2>
              <button className="add-btn" onClick={addEducation}>+ Add</button>
            </div>
            {education.length === 0 && <p className="empty-text">No education added yet.</p>}
            {education.map((edu, i) => (
              <div key={i} className="entry-card education-card">
                <div className="entry-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                    <path d="M6 12v5c0 1.1 2.7 3 6 3s6-1.9 6-3v-5"/>
                  </svg>
                  <span>Education</span>
                </div>
                <div className="entry-fields">
                  <div className="field-row">
                    <label>Degree</label>
                    <input type="text" placeholder="e.g. BSc Computer Science" value={edu.degree} onChange={(e) => updateEducation(i, 'degree', e.target.value)} />
                  </div>
                  <div className="field-row">
                    <label>Institution</label>
                    <input type="text" placeholder="e.g. FAST-NUCES" value={edu.institution} onChange={(e) => updateEducation(i, 'institution', e.target.value)} />
                  </div>
                  <div className="field-row">
                    <label>Year</label>
                    <input type="text" placeholder="e.g. 2020-2024" value={edu.year} onChange={(e) => updateEducation(i, 'year', e.target.value)} />
                  </div>
                </div>
                <button className="remove-btn" onClick={() => removeEducation(i)}>&times;</button>
              </div>
            ))}
          </div>

          <div className="profile-section">
            <div className="section-head">
              <h2>Skills</h2>
            </div>
            <div className="tag-input-row">
              <input type="text" placeholder="Add a skill..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
              <button className="add-btn" onClick={addSkill}>+ Add</button>
            </div>
            <div className="tags-container">
              {skills.length === 0 && <p className="empty-text">No skills added yet.</p>}
              {skills.map((skill, i) => (
                <span key={i} className="tag skill-tag">{skill}<button onClick={() => removeSkill(skill)}>&times;</button></span>
              ))}
            </div>
          </div>

          <div className="profile-section">
            <div className="section-head">
              <h2>Interests</h2>
            </div>
            <div className="tag-input-row">
              <input type="text" placeholder="Add an interest..." value={newInterest} onChange={(e) => setNewInterest(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())} />
              <button className="add-btn" onClick={addInterest}>+ Add</button>
            </div>
            <div className="tags-container">
              {interests.length === 0 && <p className="empty-text">No interests added yet.</p>}
              {interests.map((interest, i) => (
                <span key={i} className="tag interest-tag">{interest}<button onClick={() => removeInterest(interest)}>&times;</button></span>
              ))}
            </div>
          </div>

          <div className="profile-section">
            <div className="section-head">
              <h2>Work Experience</h2>
              <button className="add-btn" onClick={addWorkExperience}>+ Add</button>
            </div>
            {workExperience.length === 0 && <p className="empty-text">No work experience added yet.</p>}
            {workExperience.map((work, i) => (
              <div key={i} className="entry-card work-card">
                <div className="entry-badge work-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                    <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                  </svg>
                  <span>Work Experience</span>
                </div>
                <div className="entry-fields">
                  <div className="field-row">
                    <label>Company</label>
                    <input type="text" placeholder="e.g. Google" value={work.company} onChange={(e) => updateWorkExperience(i, 'company', e.target.value)} />
                  </div>
                  <div className="field-row">
                    <label>Role</label>
                    <input type="text" placeholder="e.g. Software Engineer" value={work.role} onChange={(e) => updateWorkExperience(i, 'role', e.target.value)} />
                  </div>
                  <div className="field-row">
                    <label>Duration</label>
                    <input type="text" placeholder="e.g. 6 months" value={work.duration} onChange={(e) => updateWorkExperience(i, 'duration', e.target.value)} />
                  </div>
                  <div className="field-row">
                    <label>Description</label>
                    <textarea placeholder="Describe your role and responsibilities..." value={work.description} onChange={(e) => updateWorkExperience(i, 'description', e.target.value)} rows={3} />
                  </div>
                </div>
                <button className="remove-btn" onClick={() => removeWorkExperience(i)}>&times;</button>
              </div>
            ))}
          </div>

          <div className="profile-section">
            <div className="section-head">
              <h2>Resume</h2>
            </div>
            <div className="resume-upload">
              {resume ? (
                <a className="resume-info resume-link" href={`http://localhost:5000/uploads/${resume}`} target="_blank" rel="noopener noreferrer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <polyline points="10 9 9 9 8 9"/>
                  </svg>
                  <span>{resume}</span>
                  <span className="open-hint">Open</span>
                </a>
              ) : (
                <p className="empty-text">No resume uploaded yet.</p>
              )}
              <label className="upload-btn">
                {resume ? 'Replace' : 'Upload PDF'}
                <input type="file" accept=".pdf" onChange={handleResumeUpload} hidden />
              </label>
            </div>
          </div>
        </div>

        <div className="save-bar">
          {message && <span className={`save-msg ${message.includes('Failed') ? 'error' : 'success'}`}>{message}</span>}
          <button className="save-btn" onClick={handleSave} disabled={saving}>
            {saving ? <><Spinner size={16} /> Saving&hellip;</> : 'Save Profile'}
          </button>
        </div>
      </main>
    </div>
  )
}

export default Profile