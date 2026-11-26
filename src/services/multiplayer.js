/**
 * Real-time Multiplayer Manager for Online Chess Rooms
 * Uses Server-Sent Events (SSE) with automatic fallback polling
 */

import { api } from './api';

export class MultiplayerRoomClient {
  constructor(roomCode, onEvent) {
    this.roomCode = (roomCode || '').toUpperCase();
    this.onEvent = onEvent;
    this.eventSource = null;
    this.pollInterval = null;
    this.lastVersion = 0;
    this.isConnected = false;
  }

  connect() {
    if (!this.roomCode) return;

    // Try native EventSource (SSE)
    if (typeof EventSource !== 'undefined') {
      try {
        const streamUrl = `/api/rooms/${this.roomCode}/stream`;
        this.eventSource = new EventSource(streamUrl);

        this.eventSource.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data);
            this.isConnected = true;
            if (data.room && data.room.version > this.lastVersion) {
              this.lastVersion = data.room.version;
              this.onEvent?.(data);
            }
          } catch (err) {
            console.error('[Multiplayer] Event parse error:', err);
          }
        };

        this.eventSource.onerror = () => {
          // Fallback to polling if SSE encounters an issue
          if (!this.pollInterval) {
            this.startPolling();
          }
        };
        return;
      } catch (err) {
        console.warn('[Multiplayer] SSE init failed, using polling:', err);
      }
    }

    this.startPolling();
  }

  startPolling() {
    if (this.pollInterval) return;
    this.pollInterval = setInterval(async () => {
      const res = await api.rooms.get(this.roomCode);
      if (res && res.success && res.room) {
        this.isConnected = true;
        if (res.room.version > this.lastVersion) {
          this.lastVersion = res.room.version;
          this.onEvent?.({ type: 'sync', room: res.room });
        }
      }
    }, 1000);
  }

  async sendMove(move, san, fen, playerId) {
    return api.rooms.makeMove(this.roomCode, move, san, fen, playerId);
  }

  async resign(playerId) {
    return api.rooms.resign(this.roomCode, playerId);
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    this.isConnected = false;
  }
}
