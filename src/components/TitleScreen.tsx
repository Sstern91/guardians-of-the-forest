import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Compass,
  Copy,
  Globe,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  User,
  Users,
  Wifi,
} from 'lucide-react';
import { DIFFICULTIES } from '../game/boardData';
import { PLAYER_COLORS } from '../game/engine';
import { CharacterId, DifficultyId, LobbyPlayerConfig } from '../game/types';
import { InstallAppButton } from './InstallAppButton';

interface TitleScreenProps {
  initialRoomCode: string;
  hasSavedSoloGame: boolean;
  hasSavedLocalGame: boolean;
  highScore: number;
  // Online lobby state
  netStatus: 'idle' | 'connecting' | 'open' | 'error' | 'disconnected';
  netDetail: string;
  roomCode: string;
  isHost: boolean;
  localPlayerId: string;
  onlinePlayers: LobbyPlayerConfig[];
  onlineDifficulty: DifficultyId;
  onStartSoloGame: (difficulty: DifficultyId) => void;
  onResumeSoloGame: () => void;
  onHostRoom: (playerName: string, difficulty: DifficultyId) => void;
  onJoinRoom: (roomCode: string, playerName: string) => void;
  onLeaveRoom: () => void;
  onSetOnlineTeam: (playerId: string, team: CharacterId) => void;
  onSetOnlineDifficulty: (difficulty: DifficultyId) => void;
  onStartOnlineGame: () => void;
  onStartLocalGame: (players: LobbyPlayerConfig[], difficulty: DifficultyId) => void;
  onResumeLocalGame: () => void;
  onOpenTutorial: () => void;
  onOpenRules: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  initialRoomCode,
  hasSavedSoloGame,
  hasSavedLocalGame,
  highScore,
  netStatus,
  netDetail,
  roomCode,
  isHost,
  localPlayerId,
  onlinePlayers,
  onlineDifficulty,
  onStartSoloGame,
  onResumeSoloGame,
  onHostRoom,
  onJoinRoom,
  onLeaveRoom,
  onSetOnlineTeam,
  onSetOnlineDifficulty,
  onStartOnlineGame,
  onStartLocalGame,
  onResumeLocalGame,
  onOpenTutorial,
  onOpenRules,
}) => {
  const [tab, setTab] = useState<'solo' | 'online' | 'local'>(
    initialRoomCode ? 'online' : 'solo'
  );
  const [soloDiff, setSoloDiff] = useState<DifficultyId>('standard');
  const [playerName, setPlayerName] = useState<string>('');
  const [joinCode, setJoinCode] = useState<string>(initialRoomCode);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const [localDiff, setLocalDiff] = useState<DifficultyId>('standard');
  const [localPlayers, setLocalPlayers] = useState<LobbyPlayerConfig[]>([
    { id: 'local_1', name: 'Spieler 1', team: 'bear', color: PLAYER_COLORS[0] },
    { id: 'local_2', name: 'Spieler 2', team: 'hare', color: PLAYER_COLORS[1] },
  ]);

  const addLocalPlayer = () => {
    if (localPlayers.length >= 6) return;
    const idx = localPlayers.length;
    const bearCount = localPlayers.filter((p) => p.team === 'bear').length;
    const hareCount = localPlayers.filter((p) => p.team === 'hare').length;
    setLocalPlayers([
      ...localPlayers,
      {
        id: `local_${Date.now()}_${idx}`,
        name: `Spieler ${idx + 1}`,
        team: bearCount <= hareCount ? 'bear' : 'hare',
        color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
      },
    ]);
  };

  const removeLocalPlayer = (id: string) => {
    if (localPlayers.length <= 2) return;
    setLocalPlayers(localPlayers.filter((p) => p.id !== id));
  };

  const localBothTeamsFilled =
    localPlayers.some((p) => p.team === 'bear') && localPlayers.some((p) => p.team === 'hare');

  const onlineConnected = onlinePlayers.filter((p) => p.connected !== false);
  const onlineBothTeamsFilled =
    onlineConnected.some((p) => p.team === 'bear') &&
    onlineConnected.some((p) => p.team === 'hare');

  const inviteUrl = roomCode
    ? `${window.location.origin}${window.location.pathname}?room=${roomCode}`
    : '';

  const copyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  const inOnlineLobby = netStatus === 'open' || netStatus === 'connecting';

  return (
    <div className="title-screen">
      <div className="title-grid mp-title-grid">
        <div>
          <div className="title-cover-wrap">
            <img
              src="./assets/titel.webp"
              alt="Guardians of the Forest – Bär & Hase: Kampf gegen die Schattenhexe"
              className="title-cover-img"
            />
          </div>

          <div className="tutorial-cta-card" style={{ marginTop: 14, marginBottom: 0 }}>
            <div className="tutorial-cta-head">
              <Compass size={20} color="var(--emerald)" />
              <div>
                <strong>Physisches Brettspiel vor dir?</strong>
                <span>
                  Interaktiver Schritt-für-Schritt-Aufbau &amp; geführte erste Runden am Tisch.
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-emerald"
                style={{ flex: 1 }}
                onClick={onOpenTutorial}
              >
                <Compass size={16} /> Brettspiel-Tutorial starten
              </button>
              <button type="button" className="btn-secondary" onClick={onOpenRules}>
                <BookOpen size={15} /> Regeln
              </button>
              <InstallAppButton />
            </div>
          </div>
        </div>

        <div className="title-info">
          <h1>Guardians of the Forest</h1>
          <p className="title-subtitle">
            Bär &amp; Hase – Kampf gegen die Schattenhexe · Solo &amp; Multiplayer (1–6 Spieler)
          </p>

          {/* 3 Digital Play Modes */}
          <div className="mp-mode-tabs">
            <button
              type="button"
              className={`mp-mode-tab ${tab === 'solo' ? 'active' : ''}`}
              onClick={() => setTab('solo')}
            >
              <User size={15} /> Solo (1 Spieler)
            </button>
            <button
              type="button"
              className={`mp-mode-tab ${tab === 'online' ? 'active' : ''}`}
              onClick={() => setTab('online')}
            >
              <Globe size={15} /> Online (2–6)
            </button>
            <button
              type="button"
              className={`mp-mode-tab ${tab === 'local' ? 'active' : ''}`}
              onClick={() => setTab('local')}
            >
              <Users size={15} /> Lokal (2–6)
            </button>
          </div>

          {/* ===== TAB 1: SOLO MODE ===== */}
          {tab === 'solo' && (
            <div className="mp-panel">
              <p className="mp-help-text">
                Steuere <strong>Der Bär</strong> und <strong>Der Hase</strong> gemeinsam gegen die
                Schattenhexe, birg alle 3 Mondkristalle und erfülle beide Geheimziele!
              </p>

              <div className="difficulty-list" role="radiogroup" aria-label="Schwierigkeitsgrad">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`difficulty-btn ${soloDiff === d.id ? 'active' : ''}`}
                    onClick={() => setSoloDiff(d.id)}
                  >
                    <strong>{d.name}</strong>
                    <span>{d.subtitle}</span>
                  </button>
                ))}
              </div>

              <div className="title-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onStartSoloGame(soloDiff)}
                >
                  <Play size={18} />
                  Neues Solo-Abenteuer starten
                </button>

                {hasSavedSoloGame && (
                  <button type="button" className="btn-secondary" onClick={onResumeSoloGame}>
                    <RotateCcw size={16} />
                    Solo fortsetzen
                  </button>
                )}
              </div>

              {highScore > 0 && (
                <div className="highscore-pill">
                  <Trophy size={15} />
                  Bester Solo-Rekord: {highScore} Sterne
                </div>
              )}
            </div>
          )}

          {/* ===== TAB 2: ONLINE P2P MULTIPLAYER ===== */}
          {tab === 'online' && (
            <div className="mp-panel">
              {!inOnlineLobby ? (
                <>
                  <p className="mp-help-text">
                    Spielt zu 2–6 Spielern auf getrennten Handys oder PCs! Jeder sieht nur sein
                    eigenes <strong>Geheimziel</strong> auf dem eigenen Bildschirm.
                  </p>

                  <label className="mp-label">Dein Spielername:</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="z. B. Helen, Sascha, Steffi ..."
                    value={playerName}
                    maxLength={22}
                    onChange={(e) => setPlayerName(e.target.value)}
                  />

                  <div className="mp-online-split">
                    <div className="mp-online-box">
                      <h4>Neuen Raum erstellen</h4>
                      <p>Erstelle eine Lobby und teile den Raum-Code oder Einladungslink.</p>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ width: '100%' }}
                        onClick={() => onHostRoom(playerName || 'Gastgeber', 'standard')}
                      >
                        <Wifi size={16} /> Raum erstellen
                      </button>
                    </div>

                    <div className="mp-online-box">
                      <h4>Raum beitreten</h4>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="Raum-Code (z. B. WALD7)"
                        value={joinCode}
                        maxLength={8}
                        style={{
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          fontWeight: 700,
                        }}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      />
                      <button
                        type="button"
                        className="btn-magic"
                        style={{ width: '100%' }}
                        disabled={joinCode.trim().length < 4}
                        onClick={() => onJoinRoom(joinCode, playerName || 'Mitspieler')}
                      >
                        <Play size={16} /> Beitreten
                      </button>
                    </div>
                  </div>

                  {(netStatus === 'error' || netStatus === 'disconnected') && netDetail && (
                    <p className="mp-error-banner">{netDetail}</p>
                  )}
                </>
              ) : (
                <div className="mp-lobby-active">
                  <div className="mp-room-header">
                    <div>
                      <small style={{ color: 'var(--emerald)' }}>
                        {netStatus === 'connecting' ? 'Verbinde...' : 'Online-Raum aktiv'}
                      </small>
                      <div className="mp-room-code">{roomCode}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="btn-secondary" onClick={copyInvite}>
                        {copiedLink ? <Check size={15} /> : <Copy size={15} />}
                        {copiedLink ? 'Link kopiert!' : 'Einladungslink kopieren'}
                      </button>
                      <button type="button" className="btn-danger" onClick={onLeaveRoom}>
                        Verlassen
                      </button>
                    </div>
                  </div>

                  <p className="mp-help-text" style={{ marginBottom: 8 }}>
                    Teilt den Code <strong>{roomCode}</strong> oder den Einladungslink. Wählt euer
                    Team (2–6 Spieler, beide Teams brauchen mind. 1 Spieler):
                  </p>

                  <div className="mp-roster-list">
                    {onlinePlayers.map((p) => {
                      const isMe = p.id === localPlayerId;
                      const canEditTeam = isHost || isMe;
                      return (
                        <div key={p.id} className="mp-roster-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="mp-color-dot" style={{ background: p.color }} />
                            <strong>
                              {p.name}
                              {isMe ? ' (Du)' : ''}
                              {p.isHost ? ' 👑' : ''}
                            </strong>
                            {p.connected === false && (
                              <span className="mini-tag bad">Getrennt</span>
                            )}
                          </div>
                          <div className="mp-team-toggle">
                            <button
                              type="button"
                              disabled={!canEditTeam}
                              className={`mp-team-btn bear ${p.team === 'bear' ? 'active' : ''}`}
                              onClick={() => onSetOnlineTeam(p.id, 'bear')}
                            >
                              🐻 Bär
                            </button>
                            <button
                              type="button"
                              disabled={!canEditTeam}
                              className={`mp-team-btn hare ${p.team === 'hare' ? 'active' : ''}`}
                              onClick={() => onSetOnlineTeam(p.id, 'hare')}
                            >
                              🐰 Hase
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {isHost && (
                    <div style={{ marginTop: 10 }}>
                      <label className="mp-label">Schwierigkeitsgrad:</label>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {DIFFICULTIES.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            className={`choice-btn ${onlineDifficulty === d.id ? 'selected' : ''}`}
                            style={{ padding: '7px 11px', fontSize: '0.8rem' }}
                            onClick={() => onSetOnlineDifficulty(d.id)}
                          >
                            {d.name} ({d.maxShadow}R)
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: 14 }}>
                    {isHost ? (
                      <>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ width: '100%' }}
                          disabled={onlineConnected.length < 2 || !onlineBothTeamsFilled}
                          onClick={onStartOnlineGame}
                        >
                          <Play size={18} />
                          Online-Partie starten ({onlineConnected.length} Spieler)
                        </button>
                        {(onlineConnected.length < 2 || !onlineBothTeamsFilled) && (
                          <p className="mp-hint-small">
                            Mindestens 2 Spieler (je mind. 1 in Team Bär und Team Hase) benötigt.
                          </p>
                        )}
                      </>
                    ) : (
                      <div
                        className="pill stars"
                        style={{ width: '100%', justifyContent: 'center', padding: 10 }}
                      >
                        ⏳ Warte darauf, dass der Gastgeber das Spiel startet...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== TAB 3: LOCAL PASS & PLAY (2-6 PLAYERS) ===== */}
          {tab === 'local' && (
            <div className="mp-panel">
              <p className="mp-help-text">
                Spielt zu 2–6 Spielern gemeinsam an einem Gerät (Tablet/Laptop). Geheimziele bleiben
                verdeckt und können einzeln privat eingesehen werden!
              </p>

              <div className="mp-roster-list">
                {localPlayers.map((p, idx) => (
                  <div key={p.id} className="mp-roster-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                      <span className="mp-color-dot" style={{ background: p.color }} />
                      <input
                        type="text"
                        className="mp-inline-input"
                        value={p.name}
                        maxLength={20}
                        onChange={(e) => {
                          const next = [...localPlayers];
                          next[idx] = { ...p, name: e.target.value };
                          setLocalPlayers(next);
                        }}
                      />
                    </div>
                    <div className="mp-team-toggle">
                      <button
                        type="button"
                        className={`mp-team-btn bear ${p.team === 'bear' ? 'active' : ''}`}
                        onClick={() => {
                          const next = [...localPlayers];
                          next[idx] = { ...p, team: 'bear' };
                          setLocalPlayers(next);
                        }}
                      >
                        🐻 Bär
                      </button>
                      <button
                        type="button"
                        className={`mp-team-btn hare ${p.team === 'hare' ? 'active' : ''}`}
                        onClick={() => {
                          const next = [...localPlayers];
                          next[idx] = { ...p, team: 'hare' };
                          setLocalPlayers(next);
                        }}
                      >
                        🐰 Hase
                      </button>
                      {localPlayers.length > 2 && (
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ padding: '4px 7px' }}
                          onClick={() => removeLocalPlayer(p.id)}
                          title="Spieler entfernen"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  margin: '10px 0 12px',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={localPlayers.length >= 6}
                  onClick={addLocalPlayer}
                >
                  <Plus size={15} /> Spieler hinzufügen ({localPlayers.length}/6)
                </button>

                <div style={{ display: 'flex', gap: 6 }}>
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`choice-btn ${localDiff === d.id ? 'selected' : ''}`}
                      style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                      onClick={() => setLocalDiff(d.id)}
                    >
                      {d.name.split(' ')[0]} ({d.maxShadow}R)
                    </button>
                  ))}
                </div>
              </div>

              {!localBothTeamsFilled && (
                <p className="mp-error-banner">
                  Bitte weise sowohl Team Bär als auch Team Hase mindestens 1 Spieler zu!
                </p>
              )}

              <div className="title-actions">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!localBothTeamsFilled}
                  onClick={() => onStartLocalGame(localPlayers, localDiff)}
                >
                  <Play size={18} />
                  Lokale Partie starten ({localPlayers.length} Spieler)
                </button>

                {hasSavedLocalGame && (
                  <button type="button" className="btn-secondary" onClick={onResumeLocalGame}>
                    <RotateCcw size={16} />
                    Lokal fortsetzen
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="credit-line">
            <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Basierend auf „Guardians of the Forest“ von Helen Carstens (2026)
          </p>
        </div>
      </div>
    </div>
  );
};
