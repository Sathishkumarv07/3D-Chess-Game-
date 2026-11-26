/**
 * ChessX Frontend API Client
 * Seamlessly interfaces with the Node.js backend running on /api
 */

const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = localStorage.getItem('chessx_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, { ...options, headers });
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn(`[API] Failed to reach ${endpoint}, using client fallback:`, err.message);
    return null;
  }
}

export const api = {
  // ── Authentication ──
  auth: {
    async register(email, password, name) {
      return request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      });
    },

    async login(email, password) {
      return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    },

    async me() {
      return request('/auth/me');
    },
  },

  // ── Stats & Leaderboard ──
  stats: {
    async getLeaderboard() {
      return request('/stats/leaderboard');
    },

    async getHistory() {
      return request('/stats/history');
    },

    async recordGame(result, gameData) {
      return request('/stats/game', {
        method: 'POST',
        body: JSON.stringify({ result, gameData }),
      });
    },
  },

  // ── Multiplayer Rooms ──
  rooms: {
    async create(playerName, playerId, timeControl) {
      return request('/rooms/create', {
        method: 'POST',
        body: JSON.stringify({ playerName, playerId, timeControl }),
      });
    },

    async join(roomCode, playerName, playerId) {
      return request('/rooms/join', {
        method: 'POST',
        body: JSON.stringify({ roomCode, playerName, playerId }),
      });
    },

    async get(roomCode) {
      return request(`/rooms/${roomCode}`);
    },

    async makeMove(roomCode, move, san, fen, playerId) {
      return request(`/rooms/${roomCode}/move`, {
        method: 'POST',
        body: JSON.stringify({ move, san, fen, playerId }),
      });
    },

    async resign(roomCode, playerId) {
      return request(`/rooms/${roomCode}/resign`, {
        method: 'POST',
        body: JSON.stringify({ playerId }),
      });
    },
  },

  // ── Coach Analysis ──
  coach: {
    async analyze(fen, moves) {
      return request('/coach/analyze', {
        method: 'POST',
        body: JSON.stringify({ fen, moves }),
      });
    },
  },

  // ── Health ──
  async checkHealth() {
    return request('/health');
  },
};
