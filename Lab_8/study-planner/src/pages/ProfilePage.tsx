import { useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useTaskContext } from '../hooks/useTaskContext'

export default function ProfilePage() {
  const { user, accessToken, logout } = useAuth()
  const { showToast } = useTaskContext()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    showToast('Ви вийшли із системи', 'info')
    navigate('/login')
  }

  return (
    <div className="profile-card">
      <div className="profile-header">
        <div className="avatar-circle">
          {user?.firstName?.[0]}
          {user?.lastName?.[0]}
        </div>
        <div>
          <h2>
            {user?.firstName} {user?.lastName}
          </h2>
          <span className="status-badge-active">● Сесія активна (Authorized)</span>
        </div>
      </div>

      <div className="profile-details">
        <div className="meta-item">
          <span className="meta-label">Username</span>
          <span>@{user?.username}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Email</span>
          <span>{user?.email}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Bearer Token (скорочено)</span>
          <code className="token-preview">{accessToken?.slice(0, 28)}...</code>
        </div>
      </div>

      <button type="button" className="danger-btn" onClick={handleLogout}>
        Logout (Вийти)
      </button>
    </div>
  )
}