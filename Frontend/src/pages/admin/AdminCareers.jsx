import { useEffect, useState } from 'react'
import { Spinner } from '../../components/Loader'
import { API_URL as API } from '../../config'
const CATEGORIES = ['Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services']
const EMPTY_FORM = { title: '', category: 'Technology', description: '', salaryRange: '', demandLevel: 'Medium', skillsRequired: '', icon: '', trending: false, avgRating: 4.0 }

export default function AdminCareers() {
  const [careers, setCareers] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchCareers() }, [page, catFilter, search])

  const fetchCareers = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const params = new URLSearchParams({ page, limit: 15 })
      if (search) params.set('search', search)
      if (catFilter !== 'all') params.set('category', catFilter)
      const res = await fetch(`${API}/admin/careers?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setCareers(data.careers)
      setTotal(data.total)
      setPages(data.pages)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const openCreate = () => {
    setEditId(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  const openEdit = (c) => {
    setEditId(c._id)
    setForm({
      title: c.title,
      category: c.category,
      description: c.description,
      salaryRange: c.salaryRange,
      demandLevel: c.demandLevel,
      skillsRequired: c.skillsRequired?.join(', ') || '',
      icon: c.icon || '',
      trending: c.trending,
      avgRating: c.avgRating
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const body = {
        ...form,
        skillsRequired: form.skillsRequired ? form.skillsRequired.split(',').map(s => s.trim()).filter(Boolean) : []
      }
      const url = editId ? `${API}/admin/careers/${editId}` : `${API}/admin/careers`
      await fetch(url, {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      })
      setShowModal(false)
      fetchCareers()
    } catch (err) { console.error(err) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this career?')) return
    try {
      const token = localStorage.getItem('token')
      await fetch(`${API}/admin/careers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchCareers()
    } catch (err) { console.error(err) }
  }

  return (
    <div>
      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <h2>Careers ({total})</h2>
          <div className="header-actions">
            <div className="admin-search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input placeholder="Search careers..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <select className="filter-select" value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1) }}>
              <option value="all">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openCreate}>+ Add Career</button>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading"><Spinner size={28} /></div>
        ) : careers.length === 0 ? (
          <div className="empty-state"><p>No careers found</p></div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Demand</th>
                  <th>Rating</th>
                  <th>Trending</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {careers.map(c => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600 }}>{c.title}</td>
                    <td><span className="badge badge-student">{c.category}</span></td>
                    <td><span className={`badge badge-${c.demandLevel === 'High' ? 'featured' : c.demandLevel === 'Low' ? 'rejected' : 'pending'}`}>{c.demandLevel}</span></td>
                    <td>{c.avgRating?.toFixed(1)}</td>
                    <td>{c.trending ? <span className="badge badge-featured">Trending</span> : '—'}</td>
                    <td>
                      <div className="table-actions">
                        <button onClick={() => openEdit(c)} title="Edit">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button className="danger" onClick={() => handleDelete(c._id)} title="Delete">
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? 'Edit Career' : 'Add Career'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Software Engineer" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Demand Level</label>
                  <select value={form.demandLevel} onChange={e => setForm({ ...form, demandLevel: e.target.value })}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Career description..." />
              </div>
              <div className="form-group">
                <label>Salary Range</label>
                <input value={form.salaryRange} onChange={e => setForm({ ...form, salaryRange: e.target.value })} placeholder="e.g. $70k - $120k" />
              </div>
              <div className="form-group">
                <label>Skills (comma separated)</label>
                <input value={form.skillsRequired} onChange={e => setForm({ ...form, skillsRequired: e.target.value })} placeholder="e.g. JavaScript, React, Node.js" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Icon (emoji)</label>
                  <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} placeholder="e.g. 💻" />
                </div>
                <div className="form-group">
                  <label>Avg Rating</label>
                  <input type="number" min="0" max="5" step="0.1" value={form.avgRating} onChange={e => setForm({ ...form, avgRating: parseFloat(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={form.trending} onChange={e => setForm({ ...form, trending: e.target.checked })} />
                  Mark as Trending
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.title || !form.description}>
                {saving ? <><Spinner size={14} /> Saving</> : editId ? 'Update Career' : 'Create Career'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
