# FARBORN // SIGNAL — Social Media & Community Platform (Capstone Project 6)

**Author**: Shourya (Roll No: `2501660027`)  
**Programme**: BCA (Cyber Security), School of Engineering & Technology (SOET), K.R. Mangalam University, Gurugram  
**Live Deployment**: https://farborn-signal.onrender.com  
**GitHub Repository**: https://github.com/SabEXyy/farborn-social  

A full-stack **Social Media & Community Platform** built with **React, Tailwind CSS, Node.js, Express, and MongoDB/Mongoose**, styled after the **Farborn** cyber-brutalist & sci-fi telemetry editorial aesthetic.

---

## Design System (Farborn-Inspired)

- **Canvas & Void**: `#FCFFF9` (mint-tinted paper off-white) & `#000000` (void stage)
- **Primary Ink & Muted**: `#1A1A1A` / `#0A0A0A` & `#6B7075`
- **Signature Accents**:
  - `#00FF85` — Neon cyber-green active telemetry & hover highlights
  - `#F5005C` — Neon magenta moderation badges, urgent actions & grainy callout strip
  - `#2C3E2D` — Deep forest green structural accent
- **Surfaces & Geometry**: Strict `0px` technical cards and inputs contrasted with frosted `liquid-glass` navigation pills (`backdrop-filter: blur(18px) saturate(1.4)`), `3×2` square telemetry dot matrices, and SVG `feTurbulence` grain bands.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js, Express.js, Helmet, CORS, Express Rate Limit, Multer |
| **Database** | MongoDB + Mongoose (with automatic `mongodb-memory-server` fallback for zero-config local demos) |
| **Auth & Security** | JWT access tokens (`jsonwebtoken`), `bcryptjs` password hashing, backend RBAC (`user` / `admin`) |

---

## Demo Credentials

The database auto-seeds realistic creators, topic communities, posts, threaded comments, likes, bookmarks, notifications, blocked words, and a pending moderation report on startup when empty.

| Role | Email | Username | Password |
| --- | --- | --- | --- |
| **Admin / Moderator** | `admin@farborn.social` | `@moderator` | `Admin@123` |
| **Registered User** | `demo@farborn.social` | `@shourya` | `User@123` |
| **Registered User** | `aria@farborn.social` | `@aria_lin` | `User@123` |

---

## Project Structure

```text
farborn-social/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Navbar, PostCard, PostComposer, ConfirmModal, ReportModal, TelemetryBar, Footer
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── pages/              # Landing, Auth, Feed, PostDetail, CreateEditPost, Profile, Followers, Discover, Communities, CommunityDetail, Saved, Notifications, Settings, AdminDashboard, NotFound
│   │   └── services/           # API fetch client & media URL resolver
│   └── .env.example
├── server/                     # Express + Mongoose backend
│   ├── src/
│   │   ├── config/             # MongoDB & in-memory fallback connection
│   │   ├── controllers/        # auth, user, post, comment, community, notification, moderation
│   │   ├── middleware/         # JWT auth, requireRole RBAC, multer upload, centralized error handler
│   │   ├── models/             # 11 Mongoose models with indexes & validation
│   │   ├── routes/             # Modular REST routers
│   │   └── utils/              # Moderation keyword/spam filter, notifications helper, seed script
│   ├── uploads/                # Uploaded post/avatar media & seed editorial SVGs
│   └── .env.example
└── README.md
```

---

## Database Schema Overview

1. **User**: `name`, `username`, `email`, `passwordHash`, `role` (`user | admin`), `avatarUrl`, `bio`, `location`, `interests[]`, `followersCount`, `followingCount`, `isSuspended`, `suspensionReason`
2. **Post**: `authorId` (ref User), `communityId` (ref Community), `title`, `text`, `mediaUrl`, `tags[]`, `visibility` (`public | community | followers`), `likesCount`, `commentsCount`, `bookmarksCount`, `isRemoved`
3. **Comment**: `postId` (ref Post), `authorId` (ref User), `body`, `parentCommentId` (ref Comment for threaded replies), `isRemoved`
4. **Like**: `userId`, `postId` (unique compound index)
5. **Follow**: `followerId`, `followingId` (unique compound index)
6. **Bookmark**: `userId`, `postId` (unique compound index)
7. **Community**: `name`, `slug`, `topic`, `description`, `rules[]`, `accentColor`, `ownerId`, `membersCount`, `postsCount`
8. **CommunityMember**: `communityId`, `userId`, `role` (`owner | moderator | member`)
9. **Notification**: `recipientId`, `actorId`, `type`, `entityType`, `entityId`, `message`, `readAt`
10. **Report**: `reporterId`, `targetType` (`post | user | comment`), `targetId`, `reason`, `details`, `status`, `reviewedBy`, `actionTaken`
11. **BlockedWord**: `word`, `addedBy`

---

## Key REST API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user (`role` locked to `user`)
- `POST /api/auth/login` — Authenticate with email/username + password, returns JWT
- `POST /api/auth/logout` — Logout confirmation
- `GET /api/auth/me` — Fetch authenticated profile
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` — Reset flow
- `PATCH /api/auth/change-password` — Change password while authenticated

### Users & Follow Graph (`/api/users`)
- `GET /api/users/search?q=...` — Search users
- `GET /api/users/:usernameOrId` — View user profile & follow status
- `PATCH /api/users/me` — Update bio, interests, name, avatar (`multipart/form-data` or URL)
- `POST /api/users/:id/follow` — Follow/unfollow user + emit notification
- `GET /api/users/:id/followers` & `GET /api/users/:id/following` — Connection lists

### Posts & Interactions (`/api/posts`, `/api/comments`)
- `GET /api/posts?tab=following|latest|discover&page=1&limit=6&q=...&tag=...` — Paginated feed
- `POST /api/posts` — Create text/image post (`multipart/form-data`, safety-checked)
- `GET /api/posts/saved` — Bookmarked posts for current user
- `GET /api/posts/:id` — Single post details
- `PUT /api/posts/:id` — Edit post (author ownership or admin enforced)
- `DELETE /api/posts/:id` — Delete post and cascade likes/comments/bookmarks
- `POST /api/posts/:id/like` & `POST /api/posts/:id/bookmark` — Toggle interactions
- `GET /api/posts/:postId/comments` & `POST /api/posts/:postId/comments` — Threaded comments/replies
- `DELETE /api/comments/:id` — Delete comment (author or admin)

### Communities (`/api/communities`)
- `GET /api/communities` & `POST /api/communities` — List/search and create communities
- `GET /api/communities/:slugOrId` — Community details, rules, and member list
- `POST /api/communities/:id/join` — Join or leave a community

### Notifications, Reports & Admin Moderation (`/api/notifications`, `/api/reports`, `/api/admin`)
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- `POST /api/reports` — Report a post, comment, or user
- `GET /api/admin/overview` *(Admin only)* — Stats, reports queue, user list, blocked words
- `PATCH /api/admin/reports/:id` *(Admin only)* — Dismiss report, remove content, or suspend user
- `PATCH /api/admin/users/:id/suspend` *(Admin only)* — Suspend/reinstate account
- `POST /api/admin/blocked-words` & `DELETE /api/admin/blocked-words/:id` *(Admin only)*

---

## Local Setup & Run Instructions

### 1. Environment Variables
Copy `server/.env.example` to `server/.env`:
- `PORT=5000`
- `NODE_ENV=development`
- `MONGO_URI=` *(optional locally: leave empty or set `USE_IN_MEMORY_DB=true` to use automatic in-memory MongoDB; set your MongoDB Atlas URI for persistent cloud storage)*
- `JWT_SECRET=your_secret_key`
- `CLIENT_URL=http://localhost:5173`

### 2. Start the Backend
```bash
cd server
npm install
npm run dev
```
The API starts at `http://localhost:5000` and seeds demo data automatically on an empty database.

### 3. Start the Frontend
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
