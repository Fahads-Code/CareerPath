import React, { useEffect, useState } from 'react'
import { Spinner } from '../../components/Loader'
import { API_URL as API } from '../../config'
const STATUSES = { new: 'New', under_review: 'Under Review', responded: 'Responded', resolved: 'Resolved' }
const CATEGORIES = { general: 'General', bug_report: 'Bug Report', feature_request: 'Feature Request', complaint: 'Complaint' }
const PRIORITIES = { low: 'Low', medium: 'Medium', high: 'High' }
const STATUS_COLORS = { new: 'pending', under_review: 'student', responded: 'approved', resolved: 'featured' }
const PRIORITY_COLORS = { low: 'approved', medium: 'pending', high: 'danger' }

export default function AdminFeedback() {
  const [feedback, setFeedback] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const [replyModal, setReplyModal] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [replyLoading, setReplyLoading] = useState(false)

  useEffect(() => { fetchFeedback() }, [page, typeFilter, statusFilter])

  const fetchFeedback = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const params = new URLSearchParams({ page, limit: 15 })
      if (typeFilter !== 'all') params.set('type', typeFilter)
      if (statusFilter !== 'all') params.set('status', statusFilter)
      const res = await fetch(`${API}/admin/feedback?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setFeedback(data.feedback)
      setTotal(data.total)
      setPages(data.pages)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const apiPut = async (path, body = {}) => {
    const token = localStorage.getItem('token')
    await fetch(`${API}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body)
    })
    fetchFeedback()
  }

  const handleStatus = (id, status) => apiPut(`/admin/feedback/${id}/status`, { status })
  const handleCategory = (id, category) => apiPut(`/admin/feedback/${id}/category`, { category })
  const handlePriority = (id, priority) => apiPut(`/admin/feedback/${id}/priority`, { priority })
  const handleApprove = (id) => apiPut(`/admin/feedback/${id}/approve`)
  const handleReject = (id) => apiPut(`/admin/feedback/${id}/reject`)
  const handleFeature = (id) => apiPut(`/admin/feedback/${id}/feature`)

  const handleReply = async () => {
    if (!replyText.trim()) return
    setReplyLoading(true)
    try {
      const token = localStorage.getItem('token')
      await fetch(`${API}/admin/feedback/${replyModal._id}/reply`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reply: replyText })
      })
      setReplyModal(null)
      setReplyText('')
      fetchFeedback()
    } catch (err) { console.error(err) }
    finally { setReplyLoading(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this feedback?')) return
    try {
      const token = localStorage.getItem('token')
      await fetch(`${API}/admin/feedback/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      })
      fetchFeedback()
    } catch (err) { console.error(err) }
  }

  return (
    <div>
      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <h2>Feedback &amp; Success Stories ({total})</h2>
          <div className="header-actions">
            <select className="filter-select" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
              <option value="all">All Types</option>
              <option value="feedback">Feedback</option>
              <option value="success_story">Success Stories</option>
            </select>
            <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
              <option value="all">All Status</option>
              {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading"><Spinner size={28} /></div>
        ) : feedback.length === 0 ? (
          <div className="empty-state"><p>No feedback found</p></div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {feedback.map(f => (
                  <React.Fragment key={f._id}>
                    <tr className={expanded === f._id ? 'expanded-row' : ''} style={{ cursor: 'pointer' }} onClick={() => setExpanded(expanded === f._id ? null : f._id)}>
                      <td>{f.userId?.firstName} {f.userId?.lastName}</td>
                      <td><span className={`badge badge-${f.type === 'success_story' ? 'featured' : 'student'}`}>{f.type === 'success_story' ? 'Story' : 'Feedback'}</span></td>
                      <td style={{ fontWeight: 600 }} className="truncate">
                        {f.title}
                        {f.adminReply && <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--gold)' }}>&#9993;</span>}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <select className="filter-select compact" value={f.category || 'general'} onChange={e => handleCategory(f._id, e.target.value)}>
                          {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <select className="filter-select compact" value={f.priority || 'medium'} onChange={e => handlePriority(f._id, e.target.value)}>
                          {Object.entries(PRIORITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <select className="filter-select compact" value={f.status || 'new'} onChange={e => handleStatus(f._id, e.target.value)}>
                          {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                      <td>
                        <div className="table-actions" onClick={e => e.stopPropagation()}>
                          {!f.approved ? (
                            <button className="success" onClick={() => handleApprove(f._id)} title="Approve">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                            </button>
                          ) : (
                            <button onClick={() => handleReject(f._id)} title="Reject">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            </button>
                          )}
                          <button className={f.featured ? 'success' : ''} onClick={() => handleFeature(f._id)} title="Toggle Feature">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill={f.featured ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                          </button>
                          <button className="info" onClick={() => { setReplyModal(f); setReplyText(f.adminReply || '') }} title="Reply">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                          </button>
                          <button className="danger" onClick={() => handleDelete(f._id)} title="Delete">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expanded === f._id && (
                      <tr key={`${f._id}-detail`}>
                        <td colSpan="7">
                          <div style={{ padding: '16px 20px', background: '#faf9f7', borderRadius: 8, marginTop: -1, marginBottom: 4 }}>
                            <div style={{ marginBottom: 8 }}>
                              <strong style={{ fontSize: 13 }}>User:</strong> <span style={{ fontSize: 13 }}>{f.userId?.firstName} {f.userId?.lastName} ({f.userId?.email})</span>
                            </div>
                            {f.type === 'success_story' && (
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 12 }}>
                                <div>
                                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#5a574e', marginBottom: 4 }}>Education</div>
                                  <div style={{ fontSize: 13, color: '#17233d' }}>{f.education || '—'}</div>
                                </div>
                                <div>
                                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#5a574e', marginBottom: 4 }}>Challenges</div>
                                  <div style={{ fontSize: 13, color: '#17233d' }}>{f.challenges || '—'}</div>
                                </div>
                                <div>
                                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#5a574e', marginBottom: 4 }}>Outcome</div>
                                  <div style={{ fontSize: 13, color: '#17233d' }}>{f.outcome || '—'}</div>
                                </div>
                              </div>
                            )}
                            {f.content && <div style={{ fontSize: 13, color: '#5a574e', marginBottom: 8 }}><strong>Content:</strong> {f.content}</div>}
                            {f.rating && f.type === 'feedback' && <div style={{ fontSize: 13, color: '#5a574e', marginBottom: 8 }}><strong>Rating:</strong> {'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</div>}
                            {f.adminReply && (
                              <div style={{ marginTop: 12, padding: '12px 16px', background: '#e8f0fe', borderRadius: 8, borderLeft: '3px solid var(--gold)' }}>
                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#5a574e', marginBottom: 4 }}>Admin Reply</div>
                                <div style={{ fontSize: 13, color: '#17233d' }}>{f.adminReply}</div>
                                {f.adminRepliedAt && <div style={{ fontSize: 11, color: '#9a9689', marginTop: 4 }}>{new Date(f.adminRepliedAt).toLocaleString()}</div>}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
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

      {replyModal && (
        <div className="ss-modal-overlay" onClick={() => setReplyModal(null)}>
          <div className="ss-modal" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div className="ss-modal-header">
              <h2>Reply to {replyModal.userId?.firstName}</h2>
              <button className="ss-modal-close" onClick={() => setReplyModal(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#17233d', marginBottom: 4 }}>{replyModal.title}</div>
              <div style={{ fontSize: 13, color: '#5a574e' }}>{replyModal.content}</div>
            </div>
            <div className="ss-form-group">
              <label>Your Reply</label>
              <textarea rows="4" placeholder="Write your reply to the user..." value={replyText} onChange={e => setReplyText(e.target.value)} />
            </div>
            <div className="ss-form-actions" style={{ marginTop: 16 }}>
              <button className="ss-cancel-btn" onClick={() => setReplyModal(null)}>Cancel</button>
              <button className="ss-submit-btn" disabled={replyLoading} onClick={handleReply}>
                {replyLoading ? 'Sending...' : 'Send Reply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
