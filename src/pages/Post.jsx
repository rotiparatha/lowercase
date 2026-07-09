// Single post page. Renders Tiptap HTML as editorial prose, with like + follow
// actions and a comments section.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  arrayRemove,
  arrayUnion,
  doc,
  increment,
  updateDoc,
} from 'firebase/firestore'
import { Heart } from 'lucide-react'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import { usePost } from '../hooks/usePost'
import Avatar from '../components/Avatar'
import TagPill from '../components/TagPill'
import FollowButton from '../components/FollowButton'
import CommentSection from '../components/CommentSection'
import { formatDate } from '../utils/helpers'
import '../components/prose.css'
import './Post.css'

export default function Post() {
  const { postId } = useParams()
  const { user } = useAuth()
  const { post, loading, error, patchPost } = usePost(postId)

  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(0)
  const [animate, setAnimate] = useState(false)
  const [likeBusy, setLikeBusy] = useState(false)

  // Sync local like state once the post loads or the user changes.
  useEffect(() => {
    if (post) {
      setLiked(!!user && (post.likes || []).includes(user.uid))
      setLikesCount(post.likesCount || 0)
    }
  }, [post, user])

  async function toggleLike() {
    if (!user || likeBusy) return
    setLikeBusy(true)

    const next = !liked
    // Optimistic UI.
    setLiked(next)
    setLikesCount((c) => c + (next ? 1 : -1))
    if (next) {
      setAnimate(true)
      setTimeout(() => setAnimate(false), 350)
    }

    try {
      await updateDoc(doc(db, 'posts', post.id), {
        likes: next ? arrayUnion(user.uid) : arrayRemove(user.uid),
        likesCount: increment(next ? 1 : -1),
      })
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[like] failed', err)
      // Roll back.
      setLiked(!next)
      setLikesCount((c) => c + (next ? -1 : 1))
    } finally {
      setLikeBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="spinner-center" style={{ paddingTop: 100 }}>
        <div className="spinner" />
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="state">
        <h3>Post not found</h3>
        <p>This post may have been removed or never existed.</p>
        <Link to="/" className="btn btn-secondary" style={{ marginTop: 16 }}>
          Back home
        </Link>
      </div>
    )
  }

  const isAuthor = user?.uid === post.authorUid

  return (
    <article className="page-narrow post">
      {/* Header */}
      <header className="post-header">
        <div className="post-tags">
          {(post.tags || []).map((tag) => (
            <TagPill key={tag} tag={tag} />
          ))}
        </div>
        <h1 className="post-title">{post.title}</h1>

        <div className="post-byline">
          <Link to={`/profile/${post.authorUsername}`} className="post-byline-author">
            <Avatar src={post.authorPhotoURL} name={post.authorDisplayName} size={44} />
            <div>
              <div className="post-byline-name">{post.authorDisplayName}</div>
              <div className="dim post-byline-meta">
                @{post.authorUsername} · {formatDate(post.createdAt)}
              </div>
            </div>
          </Link>

          {user && !isAuthor && (
            <FollowButton targetUid={post.authorUid} size="btn btn-sm" />
          )}
        </div>
      </header>

      {post.coverImage && (
        <img className="post-cover" src={post.coverImage} alt={post.title} />
      )}

      {/* Body */}
      <div
        className="prose post-content"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      <hr className="divider" />

      {/* Like bar */}
      <div className="post-actions">
        <button
          type="button"
          className={`post-like ${liked ? 'liked' : ''}`}
          onClick={toggleLike}
          disabled={!user}
          title={user ? (liked ? 'Unlike' : 'Like') : 'Sign in to like'}
        >
          <Heart
            size={22}
            fill={liked ? 'currentColor' : 'none'}
            className={animate ? 'heart-animate' : ''}
          />
          <span>{likesCount}</span>
        </button>
        {!user && <span className="dim">Sign in to like and comment</span>}
      </div>

      {/* Comments */}
      <CommentSection
        postId={post.id}
        onCountChange={(delta) =>
          patchPost({ commentsCount: (post.commentsCount || 0) + delta })
        }
      />
    </article>
  )
}
