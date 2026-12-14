# 2-Minute Project Demo Video Script — FARBORN // SIGNAL

**Target Duration**: 1:50 – 2:05  
**Tip**: Record your screen at 1080p with OBS Studio or Windows Clipchamp (`Win + G`), keeping `http://localhost:5173` (or your live Vercel URL) open in Chrome.

---

### [0:00 – 0:20] Intro & Project Idea (Landing Page `/`)
- **On Screen**: Show the Landing Page (`/`), scroll slowly past the hero (`BROADCAST YOUR SIGNAL`), Trending Transmissions grid, Active Communities, and the neon-magenta footer band.
- **Voiceover**:
  > "Hi everyone, I'm Shourya, a BCA Cyber Security student at K.R. Mangalam University, and this is **FARBORN // SIGNAL** — my Capstone Project 6: a full-stack Social Media and Community Platform. Instead of a standard social feed clone, I designed it with a cyber-brutalist telemetry aesthetic featuring high-contrast monochrome, liquid-glass navigation, and neon-green and magenta status indicators."

### [0:20 – 0:45] Tech Stack & Authentication (`/login`)
- **On Screen**: Click `LOGIN` → show the dark liquid-glass auth modal. Click **USER DEMO** (`@shourya`), log in, and land on `/feed`.
- **Voiceover**:
  > "Under the hood, it's built with React, Vite, and Tailwind CSS on the frontend, paired with a Node.js, Express, and MongoDB/Mongoose REST API. Authentication uses JWT access tokens and bcrypt password hashing, with role-based access control separating regular users from moderators."

### [0:45 – 1:15] Core Social Features (`/feed`, `/posts/:id`, `/communities`, `/profile/shourya`)
- **On Screen**:
  1. On `/feed`, switch between `FOLLOWING`, `LATEST`, and `POPULAR`.
  2. Create a quick post in the inline composer (`Title` + `Text` + `Publish`) and watch it appear live.
  3. Click Like & Bookmark on a post, then open a post detail page and add a comment or reply.
  4. Click `COMMUNITIES` → open `/brutalist-systems` to show rules, members, and channel feed.
  5. Open `/notifications` to show live alerts, and `/profile/shourya` to show profile bio, interests, and followers.
- **Voiceover**:
  > "Users can switch between Following, Latest, and Popular feeds, publish text or uploaded image posts, like, bookmark, and reply in threaded comment discussions. They can also create or join topic-based communities with dedicated rules and member lists, follow other creators, and track activity in real-time notifications."

### [1:15 – 1:50] Moderation, Security & Admin Dashboard (`/admin`)
- **On Screen**:
  1. Click `Report` on a post and submit a quick report.
  2. Go to `/settings` → click `LOGOUT` → log in using **ADMIN DEMO** (`@moderator`).
  3. On `/admin`, show the platform stats, the **Reports Triage Queue** (click `DISMISS` or `REMOVE CONTENT`), the **Blocked-Word & Spam Filter**, and **User Account Suspension** controls.
- **Voiceover**:
  > "For safety and governance, the platform includes a keyword and spam filter, user reporting, and a role-protected Moderator Console. Every admin endpoint is enforced on the Express backend with role middleware—not just hidden in the UI—allowing moderators to review reports, remove violating content, manage blocked terms, or suspend accounts."

### [1:50 – 2:00] Outro
- **On Screen**: Return briefly to `/` or your GitHub repository README.
- **Voiceover**:
  > "All source code, API documentation, and setup instructions are available in the GitHub repository linked below. Thank you for watching!"
