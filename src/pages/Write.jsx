// New post editor. Title + cover upload + tags + Tiptap content.
// Publish saves with published:true and redirects to the post; "Save draft"
// stores published:false.
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { X } from 'lucide-react'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import RichTextEditor from '../components/RichTextEditor'
import ImageUpload from '../components/ImageUpload'
import { normalizeTag, stripHtml } from '../utils/helpers'
import './Write.css'

const MAX_TAGS = 5

export default function Write() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  // Reserve a post id up front so cover uploads have a stable path.
  const postRef = useMemo(() => doc(collection(db, 'posts')), [])

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  function addTag(raw) {
    const tag = normalizeTag(raw)
    if (!tag) return
    if (tags.includes(tag)) {
      setTagInput('')
      return
    }
    if (tags.length >= MAX_TAGS) {
      setError(`You can add up to ${MAX_TAGS} tags.`)
      return
    }
    setError(null)
    setTags((t) => [...t, tag])
    setTagInput('')
  }

  function onTagKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(tagInput)
    } else if (e.key === 'Backspace' && !tagInput && tags.length) {
      setTags((t) => t.slice(0, -1))
    }
  }

  async function save(published) {
    setError(null)

    if (!title.trim()) {
      setError('Please add a title.')
      return
    }
    if (published && !stripHtml(content)) {
      setError('Your post is empty. Write something before publishing.')
      return
    }
    if (saving) return
    setSaving(true)

    const now = serverTimestamp()
    const data = {
      postId: postRef.id,
      authorUid: user.uid,
      authorUsername: profile.username,
      authorDisplayName: profile.displayName,
      authorPhotoURL: profile.photoURL,
      title: title.trim(),
      content,
      coverImage: coverImage || '',
      tags,
      likes: [],
      likesCount: 0,
      commentsCount: 0,
      published,
      createdAt: now,
      updatedAt: now,
    }

    try {
      await setDoc(postRef, data)
      if (published) {
        navigate(`/post/${postRef.id}`)
      } else {
        navigate(`/profile/${profile.username}`)
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[write] save failed', err)
      setError('Could not save your post. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div className="page-narrow write">
      <div className="write-cover field">
        <ImageUpload value={coverImage} folder="covers" onChange={setCoverImage} />
      </div>

      <input
        className="write-title"
        placeholder="title"
        value={title}
        onChange={(e) => setTitle(e.target.value.toLowerCase())}
        maxLength={140}
      />

      {/* Tags */}
      <div className="write-tags">
        {tags.map((tag) => (
          <span className="pill write-tag" key={tag}>
            {tag}
            <button
              type="button"
              onClick={() => setTags((t) => t.filter((x) => x !== tag))}
              aria-label={`Remove ${tag}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        {tags.length < MAX_TAGS && (
          <input
            className="write-tag-input"
            placeholder={tags.length ? 'Add tag…' : 'Add up to 5 tags…'}
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onTagKeyDown}
            onBlur={() => tagInput && addTag(tagInput)}
          />
        )}
      </div>

      <RichTextEditor content={content} onChange={setContent} />

      {error && (
        <p className="hint" style={{ color: 'var(--danger)', marginTop: 16 }}>
          {error}
        </p>
      )}

      <div className="write-actions">
        <button className="btn btn-ghost" onClick={() => save(false)} disabled={saving}>
          Save draft
        </button>
        <button className="btn btn-primary" onClick={() => save(true)} disabled={saving}>
          {saving ? 'Publishing…' : 'Publish'}
        </button>
      </div>
    </div>
  )
}
