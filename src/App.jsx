// Top-level layout + routing.
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import FunkyBackground from './components/FunkyBackground'
import { useAuth } from './hooks/useAuth'
import Home from './pages/Home'
import Write from './pages/Write'
import Post from './pages/Post'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import Search from './pages/Search'

// Gate for routes that require authentication.
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="spinner-center" style={{ paddingTop: 120 }}>
        <div className="spinner" />
      </div>
    )
  }
  if (!user) {
    // Bounce signed-out users to the landing/home page.
    return <Navigate to="/" replace state={{ from: location }} />
  }
  return children
}

export default function App() {
  const { pathname } = useLocation()
  // Keep the reading page and editor calm — no funky background there.
  const showFunky = pathname !== '/write' && !pathname.startsWith('/post/')

  return (
    <>
      {showFunky && <FunkyBackground />}
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/write"
            element={
              <ProtectedRoute>
                <Write />
              </ProtectedRoute>
            }
          />
          <Route path="/post/:postId" element={<Post />} />
          <Route path="/profile/:username" element={<Profile />} />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route path="/search" element={<Search />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}

function NotFound() {
  return (
    <div className="state">
      <h3>Page not found</h3>
      <p>The page you're looking for doesn't exist.</p>
    </div>
  )
}
