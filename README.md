# SecureShare

A secure file-sharing app with a React (Vite) frontend and an Express/Node + MongoDB backend, ready to deploy as **two separate Render services** (Static Site + Web Service).

## Local development

```bash
# 1. Backend (c:\Users\pc\Desktop\sec-share\server)
cd server
npm install
npm run dev

# 2. Frontend (c:\Users\pc\Desktop\sec-share\client)
cd client
npm install
npm run dev
```

Or run both from the repository root:

```bash
npm install
npm start
```

- API: http://localhost:5000
- Client: http://localhost:5173 (proxies `/api` and `/uploads` to `:5000`)

---

## Deploying Client & Server Separately on Render

### Option A: Blueprint (`render.yaml`)
1. In Render, click **New → Blueprint** and select this GitHub repository.
2. Render creates two services:
   - **`sec-share-server`** (Node Web Service, `rootDir: server`)
   - **`sec-share-client`** (Static Site, `rootDir: client`, automatically linked to `sec-share-server` via `VITE_API_URL`)
3. Enter `MONGO_URI` (and optionally `CLIENT_URL` / `APP_URL` after the client URL is generated).

### Option B: Manual Setup (Two Services)

#### 1. Deploy Backend (`sec-share-server`) — **New → Web Service**
- **Root Directory:** `server`
- **Runtime:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `MONGO_URI` = your MongoDB Atlas connection string
  - `JWT_SECRET` = strong random secret
  - `CLIENT_URL` = your frontend Render URL (e.g. `https://sec-share-client.onrender.com`)
  - `APP_URL` = your frontend Render URL (used in email links)
  - `EMAIL_USER` / `EMAIL_PASS` *(optional, for share notification emails)*

#### 2. Deploy Frontend (`sec-share-client`) — **New → Static Site**
- **Root Directory:** `client`
- **Build Command:** `npm install --include=dev && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL` = your backend Render URL (e.g. `https://sec-share-server.onrender.com`)
- **Redirects / Rewrites (for React Router):**
  - Source: `/*` → Destination: `/index.html` → Action: `Rewrite`

> **Note on uploaded files:** On Render's free plan, files in `server/uploads` are stored on an ephemeral filesystem and reset on redeploy/restart. Attach a Persistent Disk at `/opt/render/project/src/server/uploads` or use cloud storage (S3/Cloudinary) for permanent storage in production.
