// Authentication context.
// Tracks the Firebase auth user + their Firestore profile document, and
// exposes sign-in / sign-out actions. On first Google sign-in it creates a
// profile document under `users/{uid}`.
import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'
import { generateUsername } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // raw firebase auth user
  const [profile, setProfile] = useState(null) // firestore users/{uid} doc
  const [loading, setLoading] = useState(true) // initial auth resolution

  // Create the profile doc the first time we see this user.
  async function ensureProfile(fbUser) {
    const ref = doc(db, 'users', fbUser.uid)
    const snap = await getDoc(ref)

    if (snap.exists()) {
      return { id: snap.id, ...snap.data() }
    }

    const newProfile = {
      uid: fbUser.uid,
      displayName: fbUser.displayName || 'Anonymous',
      email: fbUser.email || '',
      photoURL: fbUser.photoURL || '',
      username: generateUsername(fbUser.displayName),
      bio: '',
      followers: [],
      following: [],
      createdAt: serverTimestamp(),
    }
    await setDoc(ref, newProfile)
    return { id: ref.id, ...newProfile }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          setUser(fbUser)
          const p = await ensureProfile(fbUser)
          setProfile(p)
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[auth] failed to resolve profile', err)
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [])

  async function signInWithGoogle() {
    try {
      await signInWithPopup(auth, googleProvider)
      // onAuthStateChanged handles the rest.
    } catch (err) {
      // If the browser blocked the popup (or it was closed), fall back to a
      // full-page redirect, which works in more environments.
      if (
        err?.code === 'auth/popup-blocked' ||
        err?.code === 'auth/cancelled-popup-request' ||
        err?.code === 'auth/popup-closed-by-user'
      ) {
        await signInWithRedirect(auth, googleProvider)
        return
      }
      throw err
    }
  }

  async function signOut() {
    await fbSignOut(auth)
  }

  /** Re-read the current user's profile (e.g. after a settings update). */
  async function refreshProfile() {
    if (!user) return
    const snap = await getDoc(doc(db, 'users', user.uid))
    if (snap.exists()) setProfile({ id: snap.id, ...snap.data() })
  }

  /** Optimistically merge fields into the in-memory profile. */
  function patchProfile(fields) {
    setProfile((prev) => (prev ? { ...prev, ...fields } : prev))
  }

  const value = {
    user,
    profile,
    loading,
    signInWithGoogle,
    signOut,
    refreshProfile,
    patchProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used within an AuthProvider')
  return ctx
}
