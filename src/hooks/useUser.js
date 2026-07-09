// Hook to load a user profile by username (the public profile route key).
import { useEffect, useState } from 'react'
import { collection, getDocs, limit, query, where } from 'firebase/firestore'
import { db } from '../firebase'

export function useUser(username) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    async function load() {
      try {
        const q = query(
          collection(db, 'users'),
          where('username', '==', username),
          limit(1)
        )
        const snap = await getDocs(q)
        if (!active) return
        if (snap.empty) {
          setError('not-found')
          setProfile(null)
        } else {
          const d = snap.docs[0]
          setProfile({ id: d.id, ...d.data() })
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load profile')
      } finally {
        if (active) setLoading(false)
      }
    }

    if (username) load()
    return () => {
      active = false
    }
  }, [username])

  // Allow callers to patch follower counts optimistically.
  function patchProfile(fields) {
    setProfile((prev) => (prev ? { ...prev, ...fields } : prev))
  }

  return { profile, loading, error, patchProfile }
}

export default useUser
