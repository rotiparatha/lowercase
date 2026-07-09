// Edit profile: display name, unique username, bio, and avatar.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import Avatar from '../components/Avatar'
import ImageUpload from '../components/ImageUpload'
import { isValidUsername } from '../utils/helpers'
import './Settings.css'

const BIO_MAX = 160

export default function Settings() {
  const { user, profile, patchProfile, refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState(profile?.displayName || '')
  const [username, setUsername] = useState(profile?.username || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Returns true if the username is free (or unchanged).
  async function isUsernameAvailable(name) {
    if (name === profile.username) return true
    const snap = await getDocs(
      query(collection(db, 'users'), where('username', '==', name), limit(1))
    )
    return snap.empty
  }

  async function save(e) {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    const trimmedName = displayName.trim()
    const trimmedUser = username.trim().toLowerCase()

    if (!trimmedName) return setError('Display name cannot be empty.')
    if (!isValidUsername(trimmedUser)) {
      return setError(
        'Username must be 3–20 characters: lowercase letters, numbers, and underscores only.'
      )
    }

    setSaving(true)
    try {
      if (!(await isUsernameAvailable(trimmedUser))) {
        setError('That username is already taken.')
        setSaving(false)
        return
      }

      const updates = {
        displayName: trimmedName,
        username: trimmedUser,
        bio: bio.trim().slice(0, BIO_MAX),
        photoURL: photoURL || '',
      }
      await updateDoc(doc(db, 'users', user.uid), updates)
      patchProfile(updates)
      await refreshProfile()
      setSuccess(true)
      // Jump to the (possibly renamed) profile.
      setTimeout(() => navigate(`/profile/${trimmedUser}`), 600)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[settings] save failed', err)
      setError('Could not save changes. Please try again.')
      setSaving(false)
    }
  }

  if (!profile) return null

  return (
    <div className="page-narrow settings">
      <h1 className="settings-title">Settings</h1>
      <p className="muted settings-sub">Manage how others see you.</p>

      <form onSubmit={save} className="settings-form">
        {/* Avatar */}
        <div className="field">
          <span className="label">Profile photo</span>
          <div className="settings-avatar-row">
            <Avatar src={photoURL} name={displayName} size={72} />
            <div className="settings-avatar-upload">
              <ImageUpload value={photoURL} folder="avatars" onChange={setPhotoURL} />
            </div>
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="displayName">Display name</label>
          <input
            id="displayName"
            className="input"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={50}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="username">Username</label>
          <div className="settings-username">
            <span className="settings-username-at">@</span>
            <input
              id="username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              maxLength={20}
            />
          </div>
          <p className="hint">Lowercase letters, numbers and underscores. 3–20 characters.</p>
        </div>

        <div className="field">
          <label className="label" htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            className="textarea"
            value={bio}
            maxLength={BIO_MAX}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A sentence or two about yourself."
          />
          <p className="hint">{bio.length}/{BIO_MAX}</p>
        </div>

        {error && <p className="hint" style={{ color: 'var(--danger)' }}>{error}</p>}
        {success && <p className="hint" style={{ color: 'var(--accent)' }}>Saved!</p>}

        <div className="settings-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
