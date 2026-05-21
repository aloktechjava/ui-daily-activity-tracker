import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const EMPTY = { title: '', description: '', category: '', activityTime: '', durationMins: '' }

export default function Activities() {
  const [activities, setActivities] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

  const load = async () => {
    try {
      const { data } = await api.get('/activities')
      setActivities(data)
    } catch {
      setError('Failed to load activities.')
    }
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const payload = {
      ...form,
      // datetime-local gives "2024-01-15T14:30" — backend expects seconds
      activityTime: form.activityTime + ':00',
      durationMins: form.durationMins ? parseInt(form.durationMins) : null
    }
    try {
      if (editingId) {
        await api.put(`/activities/${editingId}`, payload)
        setEditingId(null)
      } else {
        await api.post('/activities', payload)
      }
      setForm(EMPTY)
      load()
    } catch {
      setError('Failed to save activity.')
    } finally {
      setLoading(false)
    }
  }

  const startEdit = a => {
    setEditingId(a.id)
    setForm({
      title: a.title,
      description: a.description ?? '',
      category: a.category ?? '',
      activityTime: a.activityTime?.slice(0, 16) ?? '',
      durationMins: a.durationMins?.toString() ?? ''
    })
  }

  const cancelEdit = () => { setEditingId(null); setForm(EMPTY) }

  const handleDelete = async id => {
    if (!confirm('Delete this activity?')) return
    await api.delete(`/activities/${id}`)
    load()
  }

  return (
    <div className="page">
      <nav className="breadcrumb"><Link to="/dashboard">← Dashboard</Link></nav>
      <h2>{editingId ? 'Edit Activity' : 'Log Activity'}</h2>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="activity-form">
        <input placeholder="Title *" value={form.title} onChange={set('title')} required />
        <textarea placeholder="Description" value={form.description} onChange={set('description')} />
        <div className="row">
          <input placeholder="Category (e.g. Exercise, Work)" value={form.category} onChange={set('category')} />
          <input type="number" placeholder="Duration (min)" value={form.durationMins} onChange={set('durationMins')} min="1" />
        </div>
        <input type="datetime-local" value={form.activityTime} onChange={set('activityTime')} required />
        <div className="row">
          <button type="submit" disabled={loading}>{loading ? 'Saving…' : editingId ? 'Update' : 'Log Activity'}</button>
          {editingId && <button type="button" className="secondary" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <h2>Your Activities</h2>
      {activities.length === 0
        ? <p className="empty">No activities yet — log your first one above!</p>
        : (
          <ul className="activity-list">
            {activities.map(a => (
              <li key={a.id} className="activity-item">
                <div className="info">
                  <strong>{a.title}</strong>
                  <div className="meta">
                    {a.category && <span className="badge">{a.category}</span>}
                    {a.durationMins && <small>{a.durationMins} min</small>}
                    <small>{new Date(a.activityTime).toLocaleString()}</small>
                  </div>
                  {a.description && <p>{a.description}</p>}
                </div>
                <div className="actions">
                  <button className="secondary" onClick={() => startEdit(a)}>Edit</button>
                  <button className="danger" onClick={() => handleDelete(a.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}
