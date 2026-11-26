import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import Toast from '../components/Toast'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'

export default function AppLayout() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/tasks')
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <NavLink to="/tasks" className="brand-link">
            📚 Study Planner
          </NavLink>

          <nav className="nav-links">
            <NavLink
              to="/tasks"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Tasks
            </NavLink>

            <NavLink
              to="/profile"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Profile
            </NavLink>

            {isAuthenticated ? (
              <div className="nav-auth">
                <span className="nav-user">@{user?.username}</span>
                <button type="button" className="nav-logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? 'nav-link login-pill active' : 'nav-link login-pill'
                }
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>

      <ConfirmDeleteModal />
      <Toast />
    </div>
  )
}