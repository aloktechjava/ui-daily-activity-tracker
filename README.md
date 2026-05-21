# DAT — Frontend (`dat-ui`)

React 18 + Vite 5 PWA frontend for the Daily Activity Tracker.  
Connects to the backend API Gateway at `http://localhost:8080`.

---

## Repository Structure

```
dat-ui/
├── src/
│   ├── api/
│   │   └── axios.js          # Axios instance — JWT interceptor + 401 redirect
│   ├── components/           # Shared UI components
│   ├── context/
│   │   └── AuthContext.jsx   # Login / register / logout + localStorage
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Activities.jsx    # Full CRUD
│   │   ├── AiChat.jsx        # RAG-powered AI chat
│   │   └── Analytics.jsx     # Weekly summary
│   ├── routes/
│   │   └── ProtectedRoute.jsx
│   ├── App.jsx
│   └── main.jsx
├── nginx.conf                # nginx config for Docker (SPA + /api proxy)
├── Dockerfile                # Multi-stage: node build → nginx:alpine
├── vite.config.js            # Vite + PWA config + dev proxy
└── package.json
```

---

## Prerequisites

| Tool | Version | Download |
|---|---|---|
| Node.js | 18+ (20 recommended) | https://nodejs.org |
| npm | 9+ (bundled with Node) | — |

> **Backend must be running** on `http://localhost:8080` (API Gateway).  
> See `../dat-be/README.md` for backend setup.

---

## Run Locally — Development Mode

### 1. Install dependencies

```bash
cd dat-ui
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

Opens at **http://localhost:3000**

The Vite dev server automatically proxies all `/api/*` requests to `http://localhost:8080` (the gateway), so no CORS issues during development.

```
Browser → localhost:3000/api/auth/login
              ↓ Vite proxy strips /api
       → localhost:8080/auth/login   (API Gateway)
```

### 3. Make sure the backend is running

The frontend needs the API Gateway on port 8080. Minimum backend to start:

```bash
# In dat-be directory
docker compose up -d dat-postgres dat-redis dat-core dat-gateway
```

---

## Run via Docker (Production Mode)

### Option A — Using docker compose from `dat-be`

```bash
# In dat-be directory
docker compose up -d dat-frontend
```

The container serves the built React app on **http://localhost:3000** via nginx.  
nginx proxies `/api/*` → `http://dat-gateway:8080/` internally (no CORS needed).

### Option B — Build and run the Docker image manually

```bash
# Build
docker build -t dat-ui .

# Run (connect to the same Docker network as the backend)
docker run -d \
  --name dat-frontend \
  --network dat-network \
  -p 3000:80 \
  dat-ui
```

---

## Available Scripts

```bash
# Start dev server with hot reload (proxy → localhost:8080)
npm run dev

# Production build — outputs to dist/
npm run build

# Preview the production build locally
npm run preview

# Lint all .js and .jsx files
npm run lint
```

---

## How the API Proxy Works

### Development (Vite proxy)

Configured in `vite.config.js`:

```js
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      rewrite: path => path.replace(/^\/api/, '')
    }
  }
}
```

`/api/activities` → strips `/api` → forwards to `localhost:8080/activities`

### Production (nginx proxy)

Configured in `nginx.conf`:

```nginx
location /api/ {
    proxy_pass http://dat-gateway:8080/;
}
```

`/api/activities` → strips `/api/` → forwards to `dat-gateway:8080/activities`

Both environments use the same `baseURL: '/api'` in `src/api/axios.js` — no code change needed between dev and prod.

---

## Application Pages

| Route | Page | Auth required |
|---|---|---|
| `/login` | Login form | No |
| `/register` | Register form | No |
| `/dashboard` | Overview cards | Yes |
| `/activities` | Activity list + CRUD | Yes |
| `/ai` | AI chat (RAG-powered) | Yes |
| `/analytics` | Weekly AI summary | Yes |

All protected routes redirect to `/login` if no JWT is present.

---

## Authentication Flow

1. User logs in → API returns JWT token
2. Token is saved to `localStorage` as `token`
3. `axios.js` interceptor attaches `Authorization: Bearer <token>` to every request
4. On any `401` response → token is cleared → redirect to `/login`
5. Logout calls `POST /api/auth/logout` → backend blacklists the token in Redis

---

## PWA (Progressive Web App)

The app is a full PWA via `vite-plugin-pwa`:

- Installable on desktop and mobile ("Add to Home Screen")
- Service worker auto-updates on new deployments
- Works offline for cached routes

> **After a backend rebuild**, clear the service worker cache in the browser if you see stale UI:  
> DevTools → Application → Service Workers → **Unregister**, then hard refresh (`Ctrl+Shift+R`)

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 18.3 | UI framework |
| Vite | 5.4 | Build tool + dev server |
| React Router | 6.x | Client-side routing |
| Axios | 1.7 | HTTP client + interceptors |
| vite-plugin-pwa | 0.20 | PWA + service worker |
| nginx | alpine | Production static file server |
| Docker | — | Multi-stage production image |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm run dev` — API calls fail with 502 | Backend not running — start `dat-gateway` on port 8080 |
| Login returns 403 | Wrong URL — dev mode must use port 3000, not 8080 directly |
| Old UI showing after rebuild | Clear service worker: DevTools → Application → Service Workers → Unregister |
| Docker build fails | Run `npm install` first to check for dependency errors |
| "Invalid email or password" | Account doesn't exist — register first at `/register` |
| CORS errors in browser | You're calling port 8080 directly — use port 3000 with the proxy |
