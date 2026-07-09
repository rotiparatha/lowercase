// A single post in the feed: optional cover, title, author, excerpt,
// tags, and like/comment counts.
import { Link } from 'react-router-dom'
import { Heart, MessageCircle } from 'lucide-react'
import Avatar from './Avatar'
import TagPill from './TagPill'
import { excerpt, relativeTime } from '../utils/helpers'
import './PostCard.css'

export default function PostCard({ post }) {
  return (
    <article className="post-card card">
      {post.coverImage && (
        <Link to={`/post/${post.id}`} className="post-card-cover">
          <img src={post.coverImage} alt={post.title} loading="lazy" />
        </Link>
      )}

      <div className="post-card-body">
        {/* Author row */}
        <Link
          to={`/profile/${post.authorUsername}`}
          className="post-card-author"
          onClick={(e) => e.stopPropagation()}
        >
          <Avatar src={post.authorPhotoURL} name={post.authorDisplayName} size={28} />
          <span className="post-card-author-name">{post.authorDisplayName}</span>
          <span className="dim">·</span>
          <span className="dim">{relativeTime(post.createdAt)}</span>
        </Link>

        <Link to={`/post/${post.id}`} className="post-card-title-link">
          <h2 className="post-card-title">{post.title}</h2>
          <p className="post-card-excerpt">{excerpt(post.content, 150)}</p>
        </Link>

        <div className="post-card-footer">
          <div className="post-card-tags">
            {(post.tags || []).slice(0, 3).map((tag) => (
              <TagPill key={tag} tag={tag} />
            ))}
          </div>

          <div className="post-card-stats">
            <span className="post-card-stat">
              <Heart size={15} /> {post.likesCount || 0}
            </span>
            <span className="post-card-stat">
              <MessageCircle size={15} /> {post.commentsCount || 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}
