# Live Deployment Guide (MongoDB Atlas + Render + Vercel)

Follow these 3 quick steps to get your **Deployment Link** live for submission:

## 1. Database — MongoDB Atlas (Free Tier)
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free `M0` cluster.
2. Under **Database Access**, create a database user (save username & password).
3. Under **Network Access**, allow `0.0.0.0/0` so Render can connect.
4. Click **Connect → Drivers** and copy your connection string (`mongodb+srv://...`).

## 2. Backend API — Render (Free Web Service)
1. Push this repository to GitHub first.
2. Go to [https://render.com](https://render.com) → **New + → Web Service** → connect your GitHub repo.
3. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
   - `MONGO_URI` = `<your-mongodb-atlas-uri>`
   - `USE_IN_MEMORY_DB` = `false`
   - `JWT_SECRET` = `<any-long-random-secret>`
   - `CLIENT_URL` = `https://<your-vercel-app>.vercel.app` (update after step 3)
5. Deploy and copy your Render URL (e.g. `https://farborn-signal-api.onrender.com`). Check `https://farborn-signal-api.onrender.com/api/health` to confirm `SIGNAL_ONLINE`.

## 3. Frontend — Vercel (Free)
1. Go to [https://vercel.com](https://vercel.com) → **Add New Project** → import the same GitHub repo.
2. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variables**:
   - `VITE_API_URL` = `https://<your-render-url>.onrender.com/api`
   - `VITE_API_ORIGIN` = `https://<your-render-url>.onrender.com`
4. Deploy! Copy your live `https://<your-vercel-app>.vercel.app` link and update `CLIENT_URL` on Render so CORS matches cleanly.
