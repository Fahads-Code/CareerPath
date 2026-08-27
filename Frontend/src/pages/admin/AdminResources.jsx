import { useEffect, useState } from 'react'
import { Spinner } from '../../components/Loader'
import { API_URL as API } from '../../config'
const TYPES = ['video', 'podcast', 'explainer']
const CATEGORIES = ['Technology', 'Healthcare', 'Business', 'Creative', 'Education', 'Engineering', 'Science', 'Social Services', 'General']
const EMPTY_FORM = { title: '', type: 'video', category: 'Technology', description: '', url: '', thumbnail: '', duration: '', transcript: '', tags: '' }

export default function AdminResources() {
  const [resources, setResources] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchResources() }, [page, typeFilter, search])

  const fetchResources = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const params = new URLSearchParams({ page, limit: 15 })
      if (search) params.set('search', search)
      if (typeFilter !== 'all') params.set('type', typeFilter)
      const res = await fetch(`${API}/admin/resources?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setResources(data.resources)
      setTotal(data.total)
      setPages(data.pages)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const openCreate = () => { setEditId(null); setForm(EMPTY_FORM); setShowModal(true) }

  const openEdit = (r) => {
    setEditId(r._id)
    setForm({
      title: r.title, type: r.type, category: r.category, description: r.description,
      url: r.url, thumbnail: r.thumbnail || '', duration: r.duration || '',
      transcript: r.transcript || '', tags: r.tags?.join(', ') || ''
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const body = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(s => s.trim()).filter(Boolean) : []
      }
      const url = editId ? `${API}/admin/resources/${editId}` : `${API}/admin/resources`
      await fetch(url, {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      })
      setShowModal(false)
      fetchResources()
    } catch (err) { console.error(err) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this resource?')) return
    try {
      const token = localStorage.getItem('token')
      await fetch(`${API}/admin/resources/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      })
      fetchResources()
    } catch (err) { console.error(err) }
  }

  return (
    <div>
      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <h2>Resources ({total})</h2>
          <div className="header-actions">
            <div className="admin-search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input placeholder="Search resources..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <select className="filter-select" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
              <option value="all">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openCreate}>+ Add Resource</button>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading"><Spinner size={28} /></div>
        ) : resources.length === 0 ? (
          <div className="empty-state"><p>No resources found</p></div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resources.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 600 }} className="truncate">{r.title}</td>
                    <td><span className={`badge badge-${r.type === 'video' ? 'featured' : r.type === 'podcast' ? 'graduate' : 'student'}`}>{r.type}</span></td>
                    <td><span className="badge badge-student">{r.category}</span></td>
                    <td>{r.avgRating?.toFixed(1) || '—'} ({r.totalRatings || 0})</td>
                    <td>
                      <div className="table-actions">
                        <button onClick={() => openEdit(r)} title="Edit">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button className="danger" onClick={() => handleDelete(r._id)} title="Delete">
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
              <h2>{editId ? 'Edit Resource' : 'Add Resource'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Resource title" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>URL</label>
                <input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Thumbnail URL</label>
                  <input value={form.thumbnail} onChange={e => setForm({ ...form, thumbnail: e.target.value })} placeholder="Optional" />
                </div>
                <div className="form-group">
                  <label>Duration</label>
                  <input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 12:30" />
                </div>
              </div>
              <div className="form-group">
                <label>Tags (comma separated)</label>
                <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="e.g. react, javascript, tutorial" />
              </div>
              <div className="form-group">
                <label>Transcript</label>
                <textarea rows={3} value={form.transcript} onChange={e => setForm({ ...form, transcript: e.target.value })} placeholder="Optional transcript..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.title || !form.url}>
                {saving ? <><Spinner size={14} /> Saving</> : editId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
