// Minimal top navigation bar.
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Search, PenLine, Sun, Moon, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'
import Avatar from './Avatar'
import Logo from './Logo'
import './Navbar.css'

export default function Navbar() {
  const { user, profile, signInWithGoogle, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingIn, setSigningIn] = useState(false)

  async function handleSignIn() {
    setSigningIn(true)
    try {
      await signInWithGoogle()
      navigate('/')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[signin] failed', err)
    } finally {
      setSigningIn(false)
    }
  }

  async function handleSignOut() {
    setMenuOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" aria-label="wisenup home">
          <Logo size={28} />
        </Link>

        <nav className="navbar-actions">
          <Link to="/search" className="navbar-icon-btn" aria-label="Search">
            <Search size={19} />
          </Link>

          {user && (
            <Link to="/write" className="btn btn-secondary btn-sm navbar-write">
              <PenLine size={16} />
              <span>Write</span>
            </Link>
          )}

          <button
            type="button"
            className="navbar-icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {user ? (
            <div className="navbar-user">
              <button
                type="button"
                className="navbar-avatar-btn"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account menu"
              >
                <Avatar src={profile?.photoURL} name={profile?.displayName} size={32} />
              </button>

              {menuOpen && (
                <>
                  <div className="navbar-menu-overlay" onClick={() => setMenuOpen(false)} />
                  <div className="navbar-menu card">
                    <div className="navbar-menu-header">
                      <div className="navbar-menu-name">{profile?.displayName}</div>
                      <div className="dim">@{profile?.username}</div>
                    </div>
                    <hr className="divider" style={{ margin: '8px 0' }} />
                    <Link
                      to={`/profile/${profile?.username}`}
                      className="navbar-menu-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      My profile
                    </Link>
                    <Link
                      to="/settings"
                      className="navbar-menu-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      Settings
                    </Link>
                    <button className="navbar-menu-item danger" onClick={handleSignOut}>
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSignIn}
              disabled={signingIn}
            >
              {signingIn ? 'Signing in…' : 'Sign in'}
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
