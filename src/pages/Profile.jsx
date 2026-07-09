// Public user profile: banner, avatar, bio, follower/following counts, follow
// button, and the user's published posts.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { Settings as SettingsIcon } from 'lucide-react'
import { db } from '../firebase'
import { useAuth } from '../hooks/useAuth'
import { useUser } from '../hooks/useUser'
import Avatar from '../components/Avatar'
import FollowButton from '../components/FollowButton'
import PostCard from '../components/PostCard'
import './Profile.css'

export default function Profile() {
  const { username } = useParams()
  const { user, profile: myProfile } = useAuth()
  const { profile, loading, error, patchProfile } = useUser(username)

  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)

  // Load this author's published posts (sorted client-side to avoid a
  // composite index requirement).
  useEffect(() => {
    let active = true
    if (!profile?.uid) return

    async function load() {
      setPostsLoading(true)
      try {
        const q = query(
          collection(db, 'posts'),
          where('authorUid', '==', profile.uid),
          where('published', '==', true)
        )
        const snap = await getDocs(q)
        if (!active) return
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        setPosts(list)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[profile] posts failed', err)
      } finally {
        if (active) setPostsLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [profile?.uid])

  if (loading) {
    return (
      <div className="spinner-center" style={{ paddingTop: 100 }}>
        <div className="spinner" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="state">
        <h3>User not found</h3>
        <p>No one here goes by @{username}.</p>
        <Link to="/" className="btn btn-secondary" style={{ marginTop: 16 }}>
          Back home
        </Link>
      </div>
    )
  }

  const isOwnProfile = user?.uid === profile.uid
  // Prefer live counts from my own context when viewing my profile.
  const followerCount =
    isOwnProfile && myProfile ? myProfile.followers?.length || 0 : profile.followers?.length || 0
  const followingCount =
    isOwnProfile && myProfile ? myProfile.following?.length || 0 : profile.following?.length || 0

  return (
    <div className="profile">
      <div className="profile-banner" />

      <div className="page profile-inner">
        <div className="profile-head">
          <Avatar
            src={profile.photoURL}
            name={profile.displayName}
            size={92}
            className="profile-avatar"
          />

          <div className="profile-actions">
            {isOwnProfile ? (
              <Link to="/settings" className="btn btn-secondary btn-sm">
                <SettingsIcon size={15} /> Edit profile
              </Link>
            ) : (
              user && (
                <FollowButton
                  targetUid={profile.uid}
                  size="btn"
                  onChange={(now) =>
                    patchProfile({
                      followers: now
                        ? [...(profile.followers || []), user.uid]
                        : (profile.followers || []).filter((u) => u !== user.uid),
                    })
                  }
                />
              )
            )}
          </div>
        </div>

        <h1 className="profile-name">{profile.displayName}</h1>
        <p className="profile-username dim">@{profile.username}</p>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}

        <div className="profile-stats">
          <span>
            <strong>{followerCount}</strong> {followerCount === 1 ? 'follower' : 'followers'}
          </span>
          <span>
            <strong>{followingCount}</strong> following
          </span>
        </div>

        <hr className="divider" />

        {postsLoading ? (
          <div className="spinner-center">
            <div className="spinner" />
          </div>
        ) : posts.length === 0 ? (
          <div className="state">
            <h3>No posts yet</h3>
            <p>
              {isOwnProfile
                ? "You haven't published anything yet."
                : `${profile.displayName} hasn't published anything yet.`}
            </p>
          </div>
        ) : (
          <div className="stack-lg">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
