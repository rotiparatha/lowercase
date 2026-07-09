# wisenup — a minimal social blogging platform

A full-stack, editorial-style blogging app built with **React + Vite** and **Firebase**
(Authentication, Firestore, Storage). Clean typography, generous whitespace, a muted
neutral palette, and a complete light/dark theme.

## Features

- **Google Sign-In** with automatic Firestore profile creation
- **Rich text editor** (Tiptap): bold, italic, underline, H1–H3, lists, blockquotes,
  inline code, code blocks, dividers
- **Cover image** upload (drag & drop) to Firebase Storage
- **Discovery feed** with pagination + a **Following** tab
- **Single post** pages with animated likes and threaded comments
- **Profiles** with follow/unfollow (atomic batch writes), bio, and post lists
- **Search** by title (client-side) and **tag browsing** (array-contains queries)
- **Dark mode** toggle persisted to `localStorage`, driven entirely by CSS variables

## Tech stack

| Layer    | Choice                                   |
| -------- | ---------------------------------------- |
| Frontend | React 18, Vite, React Router v6          |
| Editor   | Tiptap                                   |
| Icons    | lucide-react                             |
| Backend  | Firebase Auth, Firestore, Cloud Storage  |

---

## 1. Prerequisites

- **Node.js 18+** and npm (install from <https://nodejs.org> — `node` was not on the
  PATH when this project was scaffolded, so install it before running the commands below).
- A Google account for the Firebase console.

## 2. Create a Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com) → **Add project**.
2. **Authentication** → Get started → **Sign-in method** → enable **Google**.
3. **Firestore Database** → Create database (start in production mode).
4. **Storage** → Get started.
5. **Project settings → General → Your apps** → register a **Web app** and copy the
   config values.

## 3. Configure environment variables

Copy the example file and fill in your config:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> Only variables prefixed with `VITE_` are exposed to the client by Vite.

## 4. Install & run

```bash
npm install
npm run dev
```

The app starts on <http://localhost:5173>.

## 5. Deploy security rules & indexes

Install the Firebase CLI and deploy the included rules and indexes:

```bash
npm install -g firebase-tools
firebase login
firebase use --add          # select your project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

- `firestore.rules` — read/write rules for users, posts, and comments
- `storage.rules` — image-only uploads for covers and avatars
- `firestore.indexes.json` — composite indexes for the feed, following tab, and tags

> If you run a query before its index exists, Firestore throws an error containing a
> one-click link to create the missing index. Deploying `firestore.indexes.json`
> creates them all up front.

---

## Firestore data model

```
users/{uid}
  uid, displayName, email, photoURL, username,
  bio, followers[], following[], createdAt

posts/{postId}
  postId, authorUid, authorUsername, authorDisplayName, authorPhotoURL,
  title, content (Tiptap HTML), coverImage, tags[],
  likes[], likesCount, commentsCount,
  published, createdAt, updatedAt

  posts/{postId}/comments/{commentId}
    commentId, authorUid, authorDisplayName, authorUsername,
    authorPhotoURL, text, createdAt
```

## Project structure

```
src/
  components/   Navbar, PostCard, CommentSection, RichTextEditor,
                FollowButton, TagPill, ImageUpload, Avatar
  pages/        Home, Write, Post, Profile, Settings, Search
  hooks/        useAuth, usePost, useUser
  context/      AuthContext, ThemeContext
  utils/        helpers (username, excerpt, relative time…)
  firebase.js   auth / db / storage exports
  App.jsx       routes + protected-route guard
  main.jsx      providers + bootstrap
  index.css     design system + light/dark theme variables
```

## Available scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the Vite dev server         |
| `npm run build`   | Production build into `dist/`     |
| `npm run preview` | Preview the production build      |

---

## Notes

- The **Following** feed uses an `in` query, which Firestore caps at 30 values, so it
  surfaces posts from up to 30 followed authors.
- Title search filters a recently-loaded batch client-side (Firestore has no native
  substring search). For large-scale full-text search, integrate Algolia or Typesense.
- Likes and comment counts are updated optimistically in the UI and reconciled with
  Firestore writes; the security rules permit any signed-in user to toggle only the
  `likes`/`likesCount` (or `commentsCount`) fields on a post they don't own.
```
