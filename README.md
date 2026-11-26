# ChessX 3D — Fullstack Architecture

This project is organized into two completely separated directories:

```text
chess project/
├── frontend/             # ⚛️ React 18 + Vite + Three.js Frontend
│   ├── src/              # React components, 3D Canvas, 2D Chess.com Board, Audio, Engine
│   ├── index.html        # HTML entry point
│   ├── vite.config.js    # Vite configuration & proxy to backend
│   └── package.json      # Frontend package configuration & dependencies
│
├── backend/              # 🐍 Python 3 (Flask + CORS) Backend
│   ├── app.py            # Main Flask application & routes registration
│   ├── run.py            # Backend runner script (listening on port 5000)
│   ├── requirements.txt  # Python dependencies (flask, flask-cors)
│   ├── routes/           # REST API endpoints (auth, stats, rooms, coach)
│   └── data/             # Persistent JSON database (users, matches, leaderboard)
│
├── scripts/              # Fullstack orchestrator runner scripts
└── package.json          # Root scripts to control both frontend & backend
```

---

## Quick Start

### 1. Run Both (Frontend + Python Backend)
```bash
npm run dev:all
```

### 2. Run Frontend Only
```bash
npm run frontend
# or:
cd frontend
npm run dev
```
*(Runs at `http://localhost:3000`)*

### 3. Run Backend Only
```bash
npm run backend
# or:
python backend/run.py
```
*(Runs at `http://127.0.0.1:5000`)*

---

## API Endpoints

- **Health Check:** `GET /api/health`
- **Authentication:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Leaderboard & Stats:** `GET /api/stats/leaderboard`, `GET /api/stats/history`, `POST /api/stats/game`
- **Multiplayer Rooms:** `POST /api/rooms/create`, `POST /api/rooms/join`, `POST /api/rooms/<code>/move`, `GET /api/rooms/<code>/stream`
- **AI Coach Analysis:** `POST /api/coach/analyze`
