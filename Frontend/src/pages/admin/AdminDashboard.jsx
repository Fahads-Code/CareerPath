import { useEffect, useState } from 'react'
import { Spinner } from '../../components/Loader'
import { API_URL as API } from '../../config'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setStats(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="admin-loading"><Spinner size={32} /></div>
  if (!stats) return <div className="empty-state"><p>Failed to load dashboard</p></div>

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon users">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          </div>
          <div className="stat-info">
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon careers">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
          </div>
          <div className="stat-info">
            <h3>{stats.totalCareers}</h3>
            <p>Careers</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon quizzes">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div className="stat-info">
            <h3>{stats.totalQuizzes}</h3>
            <p>Quiz Attempts</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon resources">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
          </div>
          <div className="stat-info">
            <h3>{stats.totalResources}</h3>
            <p>Resources</p>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="recent-list">
          <h3>Recent Users</h3>
          {stats.recentUsers.length === 0 && <p className="empty-text">No users yet</p>}
          {stats.recentUsers.map(u => (
            <div className="recent-item" key={u._id}>
              <div>
                <div className="name">{u.firstName} {u.lastName}</div>
                <div className="sub">{u.email}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge badge-${u.role}`}>{u.role}</span>
                <span className="date">{new Date(u.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="recent-list">
          <h3>Recent Quiz Attempts</h3>
          {stats.recentQuizzes.length === 0 && <p className="empty-text">No quiz attempts yet</p>}
          {stats.recentQuizzes.map(q => (
            <div className="recent-item" key={q._id}>
              <div>
                <div className="name">{q.userId?.firstName} {q.userId?.lastName}</div>
                <div className="sub">Score: {q.score} | {q.topDimension}</div>
              </div>
              <span className="date">{new Date(q.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>

      {stats.categoryStats.length > 0 && (
        <div className="recent-list" style={{ marginTop: 20 }}>
          <h3>Careers by Category</h3>
          {stats.categoryStats.map(c => (
            <div className="recent-item" key={c._id}>
              <div className="name">{c._id}</div>
              <span className="badge badge-student">{c.count} careers</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
