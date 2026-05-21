import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="dashboard">
      <header>
        <h1>Daily Activity Tracker</h1>
        <div>
          <span>Hello, {user?.name}</span>
          <button className="secondary" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <nav>
        <Link to="/activities">
          Activities
          <span>Log and manage your daily activities</span>
        </Link>
        <Link to="/ai">
          AI Coach
          <span>Chat with your productivity coach</span>
        </Link>
        <Link to="/analytics">
          Analytics
          <span>Weekly summary and insights</span>
        </Link>
      </nav>
    </div>
  )
}
