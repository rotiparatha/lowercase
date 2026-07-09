// Follow / Unfollow button.
// Updates both the viewer's `following` array and the target's `followers`
// array atomically with a Firestore batch write.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { arrayRemove, arrayUnion, doc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'

export default function FollowButton({
  targetUid,
  onChange,
  size = 'btn',
}) {
  const { user, profile, patchProfile } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  // Don't render for signed-out users on own profile handled by parent.
  const isFollowing = profile?.following?.includes(targetUid)

  async function toggle() {
    if (!user) {
      navigate('/')
      return
    }
    if (busy) return
    setBusy(true)

    const next = !isFollowing
    try {
      const batch = writeBatch(db)
      const meRef = doc(db, 'users', user.uid)
      const targetRef = doc(db, 'users', targetUid)

      if (next) {
        batch.update(meRef, { following: arrayUnion(targetUid) })
        batch.update(targetRef, { followers: arrayUnion(user.uid) })
      } else {
        batch.update(meRef, { following: arrayRemove(targetUid) })
        batch.update(targetRef, { followers: arrayRemove(user.uid) })
      }
      await batch.commit()

      // Optimistically update local state.
      const newFollowing = next
        ? [...(profile.following || []), targetUid]
        : (profile.following || []).filter((u) => u !== targetUid)
      patchProfile({ following: newFollowing })
      onChange?.(next)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[follow] failed', err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      className={`${size} ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
      onClick={toggle}
      disabled={busy}
    >
      {isFollowing ? 'Following' : 'Follow'}
    </button>
  )
}
