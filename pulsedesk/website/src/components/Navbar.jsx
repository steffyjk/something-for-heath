import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

export default function Navbar() {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <svg viewBox="0 0 32 32" className="logo-icon">
            <rect width="32" height="32" rx="6" fill="currentColor" />
            <path
              d="M6 16 L10 16 L12 10 L16 22 L20 14 L22 16 L26 16"
              stroke="var(--accent-focus)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          <span className="logo-text">PulseDesk</span>
        </Link>

        <div className="nav-links">
          {isLanding ? (
            <>
              <a href="#how-it-works" className="nav-link">How it works</a>
              <a href="#privacy" className="nav-link">Privacy</a>
              <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
            </>
          ) : (
            <Link to="/" className="btn btn-secondary">Back to Home</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
