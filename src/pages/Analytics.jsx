import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function Analytics() {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/ai/summary')
      .then(({ data }) => setSummary(data.summary))
      .catch(() => setError('Failed to load your weekly summary.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <nav className="breadcrumb"><Link to="/dashboard">← Dashboard</Link></nav>
      <h2>Weekly Summary</h2>

      {loading && <p className="empty">Generating your weekly insights…</p>}
      {error   && <p className="error">{error}</p>}
      {summary && (
        <div className="summary-card">
          {summary}
        </div>
      )}
    </div>
  )
}
