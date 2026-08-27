import { useEffect, useState } from 'react'
import { Spinner } from '../../components/Loader'
import { API_URL as API } from '../../config'

export default function AdminQuiz() {
  const [attempts, setAttempts] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('attempts')

  useEffect(() => { fetchAttempts(); fetchStats() }, [page])

  const fetchAttempts = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/admin/quiz/attempts?page=${page}&limit=15`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setAttempts(data.attempts)
      setTotal(data.total)
      setPages(data.pages)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/admin/quiz/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setStats(await res.json())
    } catch (err) { console.error(err) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this quiz attempt?')) return
    try {
      const token = localStorage.getItem('token')
      await fetch(`${API}/admin/quiz/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      })
      fetchAttempts()
      fetchStats()
    } catch (err) { console.error(err) }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button className={`btn ${tab === 'attempts' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('attempts')}>Quiz Attempts</button>
        <button className={`btn ${tab === 'stats' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('stats')}>Statistics</button>
      </div>

      {tab === 'attempts' && (
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <h2>Quiz Attempts ({total})</h2>
          </div>
          {loading ? (
            <div className="admin-loading"><Spinner size={28} /></div>
          ) : attempts.length === 0 ? (
            <div className="empty-state"><p>No quiz attempts yet</p></div>
          ) : (
            <>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Score</th>
                    <th>Top Dimension</th>
                    <th>Top Category</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map(q => (
                    <tr key={q._id}>
                      <td style={{ fontWeight: 600 }}>{q.userId?.firstName} {q.userId?.lastName}</td>
                      <td><span className="badge badge-student">{q.score}</span></td>
                      <td>{q.topDimension || '—'}</td>
                      <td>{q.topCategory || '—'}</td>
                      <td>{new Date(q.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="table-actions">
                          <button className="danger" onClick={() => handleDelete(q._id)} title="Delete">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pages > 1 && (
                <div className="pagination">
                  <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
                  {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
                    const p = i + 1
                    return <button key={p} className={page === p ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
                  })}
                  <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'stats' && stats && (
        <div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon quizzes">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <div className="stat-info">
                <h3>{stats.totalAttempts}</h3>
                <p>Total Attempts</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon users">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
              <div className="stat-info">
                <h3>{stats.avgScore?.toFixed(1) || 0}</h3>
                <p>Average Score</p>
              </div>
            </div>
          </div>

          {stats.topCategories?.length > 0 && (
            <div className="recent-list">
              <h3>Top Categories</h3>
              {stats.topCategories.map(c => (
                <div className="recent-item" key={c._id}>
                  <div className="name">{c._id || 'Uncategorized'}</div>
                  <span className="badge badge-student">{c.count} attempts</span>
                </div>
              ))}
            </div>
          )}

          {stats.scoreDistribution?.length > 0 && (
            <div className="recent-list" style={{ marginTop: 20 }}>
              <h3>Score Distribution</h3>
              {stats.scoreDistribution.map(s => (
                <div className="recent-item" key={s._id}>
                  <div className="name">{s._id === 0 ? '0-19' : s._id === 20 ? '20-39' : s._id === 40 ? '40-59' : s._id === 60 ? '60-79' : '80-100'}</div>
                  <span className="badge badge-graduate">{s.count} users (avg: {s.avgScore?.toFixed(1)})</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
