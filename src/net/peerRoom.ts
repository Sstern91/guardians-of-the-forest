import Peer, { DataConnection } from 'peerjs';
import { PLAYER_COLORS } from '../game/engine';
import { CharacterId, DifficultyId, GameAction, GameState, LobbyPlayerConfig } from '../game/types';

const PEER_PREFIX = 'gotf-mp-';

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export type NetMessage =
  | { type: 'join'; playerId: string; name: string }
  | { type: 'set_team'; playerId: string; team: CharacterId }
  | { type: 'lobby'; players: LobbyPlayerConfig[]; difficulty: DifficultyId }
  | { type: 'state'; state: GameState }
  | { type: 'action'; action: GameAction }
  | { type: 'error'; message: string };

export interface PeerRoomCallbacks {
  onStatus: (status: 'connecting' | 'open' | 'error' | 'disconnected', detail?: string) => void;
  onLobbyUpdate: (players: LobbyPlayerConfig[], difficulty: DifficultyId) => void;
  onStateUpdate: (state: GameState) => void;
  onRemoteAction?: (action: GameAction) => void;
}

export class PeerRoomManager {
  private peer: Peer | null = null;
  private connections = new Map<string, DataConnection>(); // host -> clients (keyed by playerId)
  private hostConn: DataConnection | null = null; // client -> host
  private isHost = false;
  public roomCode = '';
  public localPlayerId = '';
  private lobbyPlayers: LobbyPlayerConfig[] = [];
  private difficulty: DifficultyId = 'standard';
  private latestState: GameState | null = null;
  private callbacks: PeerRoomCallbacks;

  constructor(callbacks: PeerRoomCallbacks) {
    this.callbacks = callbacks;
  }

  public startHost(hostPlayerId: string, hostName: string, difficulty: DifficultyId = 'standard') {
    this.destroy();
    this.isHost = true;
    this.localPlayerId = hostPlayerId;
    this.roomCode = generateRoomCode();
    this.difficulty = difficulty;
    this.lobbyPlayers = [
      {
        id: hostPlayerId,
        name: hostName.trim() || 'Gastgeber',
        team: 'bear',
        color: PLAYER_COLORS[0],
        isHost: true,
        connected: true,
      },
    ];
    this.callbacks.onStatus('connecting', 'Erstelle Online-Raum...');

    const peer = new Peer(`${PEER_PREFIX}${this.roomCode}`, {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      },
    });
    this.peer = peer;

    peer.on('open', () => {
      this.callbacks.onStatus('open', `Raum ${this.roomCode} ist offen`);
      this.callbacks.onLobbyUpdate([...this.lobbyPlayers], this.difficulty);
    });

    peer.on('connection', (conn) => {
      this.setupHostClientConn(conn);
    });

    peer.on('error', (err) => {
      const msg =
        err.type === 'unavailable-id'
          ? 'Raum-Code bereits belegt – bitte erneut versuchen.'
          : `Verbindungsfehler (${err.type || 'Netzwerk'}).`;
      this.callbacks.onStatus('error', msg);
    });
  }

  private setupHostClientConn(conn: DataConnection) {
    let boundPlayerId: string | null = null;

    conn.on('data', (raw) => {
      const msg = raw as NetMessage;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'join') {
        const existing = this.lobbyPlayers.find((p) => p.id === msg.playerId);
        if (!existing && this.lobbyPlayers.length >= 6) {
          conn.send({ type: 'error', message: 'Der Raum ist bereits voll (max. 6 Spieler).' } as NetMessage);
          return;
        }
        boundPlayerId = msg.playerId;
        this.connections.set(msg.playerId, conn);

        if (existing) {
          existing.name = msg.name.trim() || existing.name;
          existing.connected = true;
        } else {
          const bearCount = this.lobbyPlayers.filter((p) => p.team === 'bear').length;
          const hareCount = this.lobbyPlayers.filter((p) => p.team === 'hare').length;
          const autoTeam: CharacterId = bearCount <= hareCount ? 'bear' : 'hare';
          this.lobbyPlayers.push({
            id: msg.playerId,
            name: msg.name.trim() || `Spieler ${this.lobbyPlayers.length + 1}`,
            team: autoTeam,
            color: PLAYER_COLORS[this.lobbyPlayers.length % PLAYER_COLORS.length],
            isHost: false,
            connected: true,
          });
        }

        this.broadcastLobby();
        if (this.latestState) {
          conn.send({ type: 'state', state: this.latestState } as NetMessage);
        }
      } else if (msg.type === 'set_team') {
        const p = this.lobbyPlayers.find((x) => x.id === msg.playerId);
        if (p) {
          p.team = msg.team;
          this.broadcastLobby();
        }
      } else if (msg.type === 'action') {
        this.callbacks.onRemoteAction?.(msg.action);
      }
    });

    conn.on('close', () => {
      if (boundPlayerId) {
        this.connections.delete(boundPlayerId);
        const p = this.lobbyPlayers.find((x) => x.id === boundPlayerId);
        if (p) {
          p.connected = false;
          this.broadcastLobby();
        }
      }
    });
  }

  public joinRoom(roomCode: string, playerId: string, playerName: string) {
    this.destroy();
    this.isHost = false;
    this.localPlayerId = playerId;
    this.roomCode = roomCode.trim().toUpperCase();
    this.callbacks.onStatus('connecting', `Verbinde mit Raum ${this.roomCode}...`);

    const peer = new Peer({
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      },
    });
    this.peer = peer;

    peer.on('open', () => {
      const conn = peer.connect(`${PEER_PREFIX}${this.roomCode}`, { reliable: true });
      this.hostConn = conn;

      conn.on('open', () => {
        this.callbacks.onStatus('open', `Verbunden mit Raum ${this.roomCode}`);
        conn.send({
          type: 'join',
          playerId: this.localPlayerId,
          name: playerName.trim() || 'Mitspieler',
        } as NetMessage);
      });

      conn.on('data', (raw) => {
        const msg = raw as NetMessage;
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'lobby') {
          this.lobbyPlayers = msg.players;
          this.difficulty = msg.difficulty;
          this.callbacks.onLobbyUpdate(msg.players, msg.difficulty);
        } else if (msg.type === 'state') {
          this.latestState = msg.state;
          this.callbacks.onStateUpdate(msg.state);
        } else if (msg.type === 'error') {
          this.callbacks.onStatus('error', msg.message);
        }
      });

      conn.on('close', () => {
        this.callbacks.onStatus('disconnected', 'Verbindung zum Raum wurde getrennt.');
      });

      conn.on('error', () => {
        this.callbacks.onStatus('error', 'Konnte keine Verbindung zum Raum herstellen.');
      });
    });

    peer.on('error', (err) => {
      const msg =
        err.type === 'peer-unavailable'
          ? `Raum „${this.roomCode}“ nicht gefunden. Prüfe den Raum-Code!`
          : `Verbindungsfehler (${err.type || 'Netzwerk'}).`;
      this.callbacks.onStatus('error', msg);
    });
  }

  public setPlayerTeam(playerId: string, team: CharacterId) {
    if (this.isHost) {
      const p = this.lobbyPlayers.find((x) => x.id === playerId);
      if (p) {
        p.team = team;
        this.broadcastLobby();
      }
    } else if (this.hostConn?.open) {
      this.hostConn.send({ type: 'set_team', playerId, team } as NetMessage);
    }
  }

  public setDifficulty(difficulty: DifficultyId) {
    if (!this.isHost) return;
    this.difficulty = difficulty;
    this.broadcastLobby();
  }

  public broadcastLobby() {
    if (!this.isHost) return;
    const msg: NetMessage = {
      type: 'lobby',
      players: [...this.lobbyPlayers],
      difficulty: this.difficulty,
    };
    this.callbacks.onLobbyUpdate([...this.lobbyPlayers], this.difficulty);
    for (const conn of this.connections.values()) {
      if (conn.open) conn.send(msg);
    }
  }

  public broadcastState(state: GameState) {
    if (!this.isHost) return;
    this.latestState = state;
    const msg: NetMessage = { type: 'state', state };
    for (const conn of this.connections.values()) {
      if (conn.open) conn.send(msg);
    }
  }

  public sendActionToHost(action: GameAction) {
    if (this.hostConn?.open) {
      this.hostConn.send({ type: 'action', action } as NetMessage);
    }
  }

  public getIsHost(): boolean {
    return this.isHost;
  }

  public destroy() {
    for (const conn of this.connections.values()) {
      try {
        conn.close();
      } catch {
        // ignore
      }
    }
    this.connections.clear();
    if (this.hostConn) {
      try {
        this.hostConn.close();
      } catch {
        // ignore
      }
      this.hostConn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
    this.latestState = null;
  }
}
