// Hook to load a single post document by id, with loading + error states.
import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'

export function usePost(postId) {
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    async function load() {
      try {
        const snap = await getDoc(doc(db, 'posts', postId))
        if (!active) return
        if (!snap.exists()) {
          setError('not-found')
          setPost(null)
        } else {
          setPost({ id: snap.id, ...snap.data() })
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load post')
      } finally {
        if (active) setLoading(false)
      }
    }

    if (postId) load()
    return () => {
      active = false
    }
  }, [postId])

  // Let callers patch the cached post (e.g. after a like toggle).
  function patchPost(fields) {
    setPost((prev) => (prev ? { ...prev, ...fields } : prev))
  }

  return { post, loading, error, patchPost }
}

export default usePost
