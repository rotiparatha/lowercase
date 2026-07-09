// Comments for a post. Reads the `comments` subcollection in chronological
// order and lets signed-in users post new comments. Keeps the post's
// `commentsCount` in sync via an increment.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  addDoc,
  collection,
  doc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import Avatar from './Avatar'
import { relativeTime } from '../utils/helpers'
import './CommentSection.css'

const MAX_LEN = 500

export default function CommentSection({ postId, onCountChange }) {
  const { user, profile } = useAuth()
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const q = query(
          collection(db, 'posts', postId, 'comments'),
          orderBy('createdAt', 'asc')
        )
        const snap = await getDocs(q)
        if (active) {
          setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        }
      } catch (err) {
        if (active) setError('Failed to load comments.')
        // eslint-disable-next-line no-console
        console.error(err)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [postId])

  async function submit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed || submitting) return
    setSubmitting(true)
    setError(null)

    const optimistic = {
      id: `tmp-${Date.now()}`,
      authorUid: user.uid,
      authorDisplayName: profile.displayName,
      authorUsername: profile.username,
      authorPhotoURL: profile.photoURL,
      text: trimmed,
      createdAt: new Date(),
      pending: true,
    }
    setComments((c) => [...c, optimistic])
    setText('')

    try {
      const ref = await addDoc(collection(db, 'posts', postId, 'comments'), {
        authorUid: user.uid,
        authorDisplayName: profile.displayName,
        authorUsername: profile.username,
        authorPhotoURL: profile.photoURL,
        text: trimmed,
        createdAt: serverTimestamp(),
      })
      await updateDoc(doc(db, 'posts', postId), { commentsCount: increment(1) })
      setComments((c) =>
        c.map((cm) => (cm.id === optimistic.id ? { ...cm, id: ref.id, pending: false } : cm))
      )
      onCountChange?.(1)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[comment] failed', err)
      setError('Could not post your comment.')
      setComments((c) => c.filter((cm) => cm.id !== optimistic.id))
      setText(trimmed)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="comments">
      <h3 className="comments-title">
        {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
      </h3>

      {user ? (
        <form className="comment-form" onSubmit={submit}>
          <Avatar src={profile?.photoURL} name={profile?.displayName} size={36} />
          <div className="comment-form-body">
            <textarea
              className="textarea"
              placeholder="add a comment…"
              value={text}
              maxLength={MAX_LEN}
              onChange={(e) => setText(e.target.value.toLowerCase())}
              rows={3}
            />
            <div className="comment-form-actions">
              <span className="dim">
                {text.length}/{MAX_LEN}
              </span>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={!text.trim() || submitting}
              >
                {submitting ? 'Posting…' : 'Comment'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="comment-signin card">
          <span className="muted">Join the conversation.</span>
          <Link to="/" className="btn btn-secondary btn-sm">
            Sign in to comment
          </Link>
        </div>
      )}

      {error && <p className="hint" style={{ color: 'var(--danger)' }}>{error}</p>}

      {loading ? (
        <div className="spinner-center">
          <div className="spinner" />
        </div>
      ) : comments.length === 0 ? (
        <p className="muted comments-empty">No comments yet. Be the first to respond.</p>
      ) : (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className={`comment ${c.pending ? 'pending' : ''}`}>
              <Avatar src={c.authorPhotoURL} name={c.authorDisplayName} size={36} />
              <div className="comment-body">
                <div className="comment-meta">
                  <Link to={`/profile/${c.authorUsername}`} className="comment-author">
                    {c.authorDisplayName}
                  </Link>
                  <span className="dim">{relativeTime(c.createdAt)}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
