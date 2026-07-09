// Home / discovery feed. Public — shows all published posts, newest first,
// with Firestore pagination (10 per page, "Load more"). Signed-in users get a
// "Following" tab that filters to authors they follow. Signed-out users see a
// splash hero with "Continue with Google" above the public feed.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import PostCard from '../components/PostCard'
import Logo from '../components/Logo'
import './Home.css'

const PAGE_SIZE = 10

export default function Home() {
  const { user, profile, signInWithGoogle } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState('discover') // 'discover' | 'following'
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [hasMore, setHasMore] = useState(true)
  const cursorRef = useRef(null)

  // Build the base query for the active tab.
  const buildQuery = useCallback(
    (after) => {
      const base = collection(db, 'posts')
      const constraints = [where('published', '==', true)]

      if (tab === 'following') {
        const following = profile?.following || []
        // Firestore `in` supports up to 30 values; show those.
        constraints.push(where('authorUid', 'in', following.slice(0, 30)))
      }

      constraints.push(orderBy('createdAt', 'desc'))
      if (after) constraints.push(startAfter(after))
      constraints.push(limit(PAGE_SIZE))
      return query(base, ...constraints)
    },
    [tab, profile]
  )

  const fetchPosts = useCallback(
    async (reset) => {
      // "Following" with no follows → empty, skip the query.
      if (tab === 'following' && (profile?.following || []).length === 0) {
        setPosts([])
        setHasMore(false)
        setLoading(false)
        return
      }

      reset ? setLoading(true) : setLoadingMore(true)
      setError(null)
      try {
        const snap = await getDocs(buildQuery(reset ? null : cursorRef.current))
        const batch = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        cursorRef.current = snap.docs[snap.docs.length - 1] || cursorRef.current
        setHasMore(snap.docs.length === PAGE_SIZE)
        setPosts((prev) => (reset ? batch : [...prev, ...batch]))
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[home] fetch failed', err)
        setError('Could not load posts. Check your Firestore indexes and rules.')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [buildQuery, tab, profile]
  )

  // Reset + load whenever the tab changes — but only for signed-in users.
  useEffect(() => {
    if (!user) return // no posts are fetched or shown until login
    cursorRef.current = null
    fetchPosts(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, user])

  async function handleSignIn() {
    try {
      await signInWithGoogle()
      navigate('/')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err)
    }
  }

  // Signed-out visitors see only the landing — no posts are shown until login.
  if (!user) {
    return (
      <div className="page">
        <section className="home-hero home-hero-full">
          <div className="home-hero-mark">
            <Logo size={46} withWordmark={false} />
          </div>
          <p className="eyebrow">words worth reading</p>
          <h1 className="home-hero-title">
            a quiet place to write, read,<br />and follow great writing.
          </h1>
          <p className="home-hero-sub">
            wisenup is a minimal blogging platform. no clutter, no noise — just
            your words and the people who want to read them.
          </p>
          <button className="btn btn-primary btn-lg home-hero-cta" onClick={handleSignIn}>
            <GoogleMark />
            continue with google
          </button>
          <p className="home-hero-foot dim">sign in to read and write.</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page">
      {/* Tabs */}
      <div className="home-tabs">
        <button
          className={`home-tab ${tab === 'discover' ? 'active' : ''}`}
          onClick={() => setTab('discover')}
        >
          Discover
        </button>
        {user && (
          <button
            className={`home-tab ${tab === 'following' ? 'active' : ''}`}
            onClick={() => setTab('following')}
          >
            Following
          </button>
        )}
      </div>

      {/* Feed */}
      {loading ? (
        <div className="spinner-center">
          <div className="spinner" />
        </div>
      ) : error ? (
        <div className="state">
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="state">
          <h3>{tab === 'following' ? 'Nothing here yet' : 'No posts yet'}</h3>
          <p>
            {tab === 'following'
              ? 'Follow some writers and their posts will appear here.'
              : 'Be the first to publish something.'}
          </p>
        </div>
      ) : (
        <>
          <div className="home-feed stack-lg">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {hasMore && (
            <div className="home-loadmore">
              <button
                className="btn btn-secondary"
                onClick={() => fetchPosts(false)}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-7.6l-6.5 5C9.6 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C39.9 36 44 30.6 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  )
}
