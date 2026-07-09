// Search & tag browsing.
//  - Text input filters the loaded batch of recent posts by title (client-side).
//  - Tag pills (unique tags from recent posts) filter via an array-contains query.
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import PostCard from '../components/PostCard'
import TagPill from '../components/TagPill'
import './Search.css'

const BATCH = 50

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTag = searchParams.get('tag') || ''

  const [recent, setRecent] = useState([]) // batch for title search + tag cloud
  const [tagPosts, setTagPosts] = useState([]) // results for the active tag
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [tagLoading, setTagLoading] = useState(false)
  const [error, setError] = useState(null)

  // Load a recent batch once (used for title search + the tag cloud).
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const snap = await getDocs(
          query(
            collection(db, 'posts'),
            where('published', '==', true),
            orderBy('createdAt', 'desc'),
            limit(BATCH)
          )
        )
        if (active) setRecent(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[search] load failed', err)
        if (active) setError('Could not load posts.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  // When a tag is active, run an array-contains query.
  useEffect(() => {
    let active = true
    if (!activeTag) {
      setTagPosts([])
      return
    }
    async function load() {
      setTagLoading(true)
      try {
        const snap = await getDocs(
          query(
            collection(db, 'posts'),
            where('published', '==', true),
            where('tags', 'array-contains', activeTag),
            limit(BATCH)
          )
        )
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        if (active) setTagPosts(list)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[search] tag query failed', err)
      } finally {
        if (active) setTagLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [activeTag])

  // Unique tags from the recent batch.
  const allTags = useMemo(() => {
    const set = new Set()
    recent.forEach((p) => (p.tags || []).forEach((t) => set.add(t)))
    return [...set].sort()
  }, [recent])

  // Title matches from the recent batch.
  const titleMatches = useMemo(() => {
    const q = text.trim().toLowerCase()
    if (!q) return []
    return recent.filter((p) => p.title?.toLowerCase().includes(q))
  }, [text, recent])

  function selectTag(tag) {
    if (tag === activeTag) {
      setSearchParams({})
    } else {
      setSearchParams({ tag })
    }
  }

  return (
    <div className="page">
      <div className="search-bar">
        <SearchIcon size={18} className="search-bar-icon" />
        <input
          className="search-input"
          placeholder="Search posts by title…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
      </div>

      {/* Tag browser */}
      {allTags.length > 0 && (
        <div className="search-tags">
          <p className="eyebrow search-tags-label">Browse tags</p>
          <div className="search-tag-cloud">
            {allTags.map((tag) => (
              <TagPill key={tag} tag={tag} active={tag === activeTag} onClick={selectTag} />
            ))}
          </div>
        </div>
      )}

      <hr className="divider" />

      {/* Results */}
      {loading ? (
        <div className="spinner-center">
          <div className="spinner" />
        </div>
      ) : error ? (
        <div className="state">
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      ) : text.trim() ? (
        <Results
          heading={`Results for “${text.trim()}”`}
          posts={titleMatches}
          emptyText="No posts match that title."
        />
      ) : activeTag ? (
        tagLoading ? (
          <div className="spinner-center">
            <div className="spinner" />
          </div>
        ) : (
          <Results
            heading={`Tagged “${activeTag}”`}
            posts={tagPosts}
            emptyText="No posts with this tag."
          />
        )
      ) : (
        <Results heading="Recent posts" posts={recent} emptyText="No posts yet." />
      )}
    </div>
  )
}

function Results({ heading, posts, emptyText }) {
  return (
    <>
      <h2 className="search-heading">{heading}</h2>
      {posts.length === 0 ? (
        <p className="muted">{emptyText}</p>
      ) : (
        <div className="stack-lg">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  )
}
