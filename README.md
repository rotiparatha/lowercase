<div align="center">

# wisenup

**a minimal, editorial-style social blogging platform**

write. post. read. nothing else.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-images-3448C5?logo=cloudinary&logoColor=white)](https://cloudinary.com)
[![Netlify](https://img.shields.io/badge/deployed%20on-Netlify-00C7B7?logo=netlify&logoColor=white)](https://www.netlify.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

### [🌐 Live demo → lowercaseit.netlify.app](https://lowercaseit.netlify.app/)

</div>

---

wisenup is a full-stack blogging platform inspired by the calm, typographic aesthetic of
tools like Linear. The reading and writing experience is deliberately quiet — clean
whitespace, a strong type hierarchy, and a complete light/dark theme — while the
"chrome" around it (landing page, background) carries a playful, hand-drawn personality.
The entire interface speaks in a single lowercase voice.

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Security](#security)
- [Design notes](#design-notes)
- [Roadmap](#roadmap)
- [License](#license)

## Features

- 🔐 **Google Sign-In** via Firebase Auth, with a user profile auto-created in Firestore on first login.
- ✍️ **Rich text editor** (Tiptap) — bold, italic, underline, H1–H3, ordered/unordered lists, blockquotes, inline code, code blocks, and dividers. Input is coerced to lowercase to match the brand voice.
- 🖼️ **Cover images & avatars** uploaded to **Cloudinary** (unsigned uploads — no server, no billing).
- 🏠 **Gated home feed** — signed-out visitors get a funky landing; the paginated discovery feed appears only after login, with a **Following** tab for authors you follow.
- ❤️ **Single post pages** with an animated like button and a threaded comments section.
- 👤 **Profiles** with follow / unfollow implemented via atomic Firestore batch writes, plus bio and a list of published posts.
- 🔎 **Search & tags** — client-side title search and `array-contains` tag browsing.
- 🎨 **Interactive "funky" background** — cartoon SVG doodles that drift with a mouse-driven parallax (respects `prefers-reduced-motion`), shown everywhere except the reading page and editor.
- 🌗 **Light / dark mode** driven entirely by CSS custom properties, persisted to `localStorage`.
- 🔡 **All-lowercase brand voice** enforced across the UI and stored content.

## Tech stack

| Layer        | Technology                                        |
| ------------ | ------------------------------------------------- |
| Frontend     | React 18, Vite 5, React Router v6                 |
| Rich text    | Tiptap 2                                          |
| Icons        | lucide-react                                      |
| Auth + Data  | Firebase Authentication, Cloud Firestore          |
| Media        | Cloudinary (unsigned upload)                      |
| Hosting      | Netlify (static SPA)                              |

## Architecture

### Firestore data model

```
users/{uid}
  uid, displayName, email, photoURL, username,
  bio, followers[], following[], createdAt

posts/{postId}
  postId, authorUid, authorUsername, authorDisplayName, authorPhotoURL,
  title, content (Tiptap HTML), coverImage (Cloudinary URL), tags[],
  likes[], likesCount, commentsCount,
  published, createdAt, updatedAt

  posts/{postId}/comments/{commentId}
    commentId, authorUid, authorDisplayName, authorUsername,
    authorPhotoURL, text, createdAt
```

State is managed with React context (`AuthContext`, `ThemeContext`) and small data
hooks (`useAuth`, `usePost`, `useUser`); there is no external state library.

## Getting started

### Prerequisites

- **Node.js 18+** and npm
- A **Firebase** project (free Spark plan is fine — Cloud Storage is *not* required)
- A **Cloudinary** account (free tier)

### 1. Clone and install

```bash
git clone https://github.com/rotiparatha/lowercase.git
cd lowercase
npm install
```

### 2. Set up Firebase

1. Create a project at the [Firebase console](https://console.firebase.google.com).
2. **Authentication → Sign-in method →** enable **Google**.
3. **Firestore Database →** create a database.
4. **Project settings → Your apps →** register a **Web app** and copy the config.
5. **Authentication → Settings → Authorized domains →** add `localhost` (present by default) and later your deployed domain.

### 3. Set up Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com) and note your **cloud name**.
2. **Settings → Upload → Upload presets → Add upload preset**, set **Signing Mode = Unsigned**, and save the preset name.

### 4. Configure environment variables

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

VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
```

> Only variables prefixed with `VITE_` are exposed to the client. `.env` is gitignored — never commit it.

### 5. Run

```bash
npm run dev          # http://localhost:5173
```

### 6. Deploy Firestore rules & indexes

```bash
npm install -g firebase-tools
firebase login
firebase use --add                                   # select your project
firebase deploy --only firestore:rules,firestore:indexes
```

The composite indexes in `firestore.indexes.json` back the discovery feed, the Following
tab, and tag browsing. (If you run a query before its index exists, Firestore logs a
one-click link to create it.)

## Deployment

The app is a static SPA — build it and host the `dist/` folder anywhere.

```bash
npm run build        # outputs to dist/
```

**Netlify:** drag `dist/` onto [app.netlify.com/drop](https://app.netlify.com/drop), or
connect the repo. A `public/_redirects` file (`/* /index.html 200`) is included so
client-side routes resolve. After deploying, add your Netlify domain to **Firebase →
Authentication → Authorized domains** so Google sign-in works in production.

## Project structure

```
src/
  components/   Navbar, PostCard, CommentSection, RichTextEditor,
                FollowButton, TagPill, ImageUpload, Avatar, Logo,
                FunkyBackground, doodles
  pages/        Home, Write, Post, Profile, Settings, Search
  hooks/        useAuth, usePost, useUser
  context/      AuthContext, ThemeContext
  utils/        helpers (username, excerpt, relative time, tag normalize)
  firebase.js   auth + db exports
  App.jsx       routes + protected-route guard
  main.jsx      providers + bootstrap
  index.css     design system + light/dark theme variables
firestore.rules          Firestore security rules
firestore.indexes.json   composite indexes
firebase.json            Firebase CLI config
```

## Security

- **Firestore rules** (`firestore.rules`): published posts and comments are world-readable; only authenticated users can create; only authors can edit/delete their own content; any signed-in user may toggle only the `likes` / `likesCount` (and `commentsCount`) fields; profiles are editable only by their owner (with a narrow exception for follower/following array updates).
- **Client secrets:** Firebase web API keys are safe to expose (they're gated by security rules + authorized domains). Cloudinary uploads use an *unsigned* preset, so no API secret ships to the browser.

## Design notes

- **Following feed** uses an `in` query, which Firestore caps at 30 values — so it surfaces posts from up to 30 followed authors.
- **Title search** filters a recently-loaded batch client-side (Firestore has no native full-text search). For scale, integrate Algolia or Typesense.
- **Likes / comment counts** update optimistically in the UI and reconcile with Firestore writes.
- **Images use Cloudinary rather than Firebase Storage** — new Firebase projects require the Blaze plan to provision a Storage bucket, so Cloudinary keeps the project fully on the free tier.

## Roadmap

- [ ] Interactive onboarding tour (write → post → read)
- [ ] Full-text search (Algolia / Typesense)
- [ ] Post editing & deletion from the UI
- [ ] Bookmarks / reading list
- [ ] Rich paste + image embeds inside posts

## License

Released under the [MIT License](LICENSE).

---

<div align="center">
built with React, Firebase, and Cloudinary.
</div>
