import { useState, type ReactNode } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  Bot,
  Briefcase,
  CheckSquare,
  FileText,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { useAuth } from '../../app/authContext'
import { HealthBadge } from './HealthBadge'

const NAV_ITEMS = [
  { to: '/resume', label: 'Resume Studio', icon: FileText },
  { to: '/jobs', label: 'Job Explorer', icon: Briefcase },
  { to: '/applications', label: 'Applications', icon: CheckSquare },
  { to: '/copilot', label: 'AI Copilot', icon: Bot },
  { to: '/onboarding', label: 'Career Goal', icon: Target },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const

export function AppShell({ children }: { children: ReactNode }) {
  const { user, profile, profileMissing, activeResumeId, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="row-between">
          <div className="brand" style={{ flex: 1, marginBottom: 12 }}>
            <span className="brand-mark">
              <Sparkles size={18} />
            </span>
            <div>
              <div className="brand-title">JobAssist AI</div>
              <div className="brand-subtitle">Resume &amp; Job Agent</div>
            </div>
          </div>
          {menuOpen && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {profile && (
            <div className="small muted" style={{ paddingInline: 4 }}>
              Target: <strong>{profile.targetRole}</strong>
            </div>
          )}

          {activeResumeId && (
            <div className="small muted" style={{ paddingInline: 4 }}>
              Active Resume:{' '}
              <span className="mono">{activeResumeId.slice(0, 8)}...</span>
            </div>
          )}

          <HealthBadge />

          {user && (
            <div className="user-pill">
              <div className="user-pill-info">
                <div className="user-pill-name">{user.name}</div>
                <div className="user-pill-email">{user.email}</div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={16} />
            Menu
          </button>
          <strong>JobAssist AI</strong>
          <Link to="/copilot" className="btn btn-primary btn-sm">
            Copilot
          </Link>
        </header>

        <main className="main-content">
          {profileMissing && (
            <div className="alert alert-warning row-between">
              <span>
                Your Career Goal is not set yet. Set your target role and
                preferences for accurate resume scoring and job matching.
              </span>
              <Link to="/onboarding" className="btn btn-secondary btn-sm">
                Set Career Goal
              </Link>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
