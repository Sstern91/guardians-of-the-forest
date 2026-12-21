import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Gem,
  Home,
  Lock,
  RotateCcw,
  Send,
  ShoppingBag,
  Skull,
  Star,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { ActionBar } from './components/ActionBar';
import { CharacterPanel } from './components/CharacterPanel';
import { GameBoard } from './components/GameBoard';
import { GameOverModal } from './components/GameOverModal';
import { PromptModal } from './components/PromptModal';
import { RulesModal } from './components/RulesModal';
import { TabletopTutorial } from './components/TabletopTutorial';
import { TitleScreen } from './components/TitleScreen';
import {
  evaluatePlayerSecretGoal,
  ITEM_CARDS,
  ITEM_ORDER,
  SECRET_GOALS_BY_ID,
} from './game/cardsData';
import {
  allCrystalsCollected,
  canLocalPlayerAct,
  createMultiplayerGameState,
  createSoloGameState,
  getPlayer,
} from './game/engine';
import { applyGameAction } from './game/reducer';
import {
  CharacterId,
  DifficultyId,
  GameAction,
  GameState,
  LobbyPlayerConfig,
} from './game/types';
import { PeerRoomManager } from './net/peerRoom';

const SOLO_SAVE_KEY = 'guardians_of_the_forest_solo_save_v2';
const SOLO_HIGHSCORE_KEY = 'guardians_of_the_forest_solo_highscore_v1';
const LOCAL_SAVE_KEY = 'guardians_of_the_forest_local_mp_save_v1';
const PLAYER_ID_KEY = 'gotf_mp_player_id_v1';

function getOrCreatePlayerId(): string {
  try {
    const existing = sessionStorage.getItem(PLAYER_ID_KEY);
    if (existing) return existing;
    const fresh = `pl_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(PLAYER_ID_KEY, fresh);
    return fresh;
  } catch {
    return `pl_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export default function App() {
  const [localPlayerId] = useState<string>(() => getOrCreatePlayerId());
  const [initialRoomCode] = useState<string>(() => {
    try {
      return (new URLSearchParams(window.location.search).get('room') || '').toUpperCase();
    } catch {
      return '';
    }
  });
  const [showTutorial, setShowTutorial] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('mode') === 'tutorial';
    } catch {
      return false;
    }
  });

  const [state, setState] = useState<GameState | null>(null);
  const stateRef = useRef<GameState | null>(null);
  stateRef.current = state;

  const [hasSavedSoloGame, setHasSavedSoloGame] = useState<boolean>(false);
  const [hasSavedLocalGame, setHasSavedLocalGame] = useState<boolean>(false);
  const [highScore, setHighScore] = useState<number>(0);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showShopPreview, setShowShopPreview] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [inspectedCard, setInspectedCard] = useState<{
    image: string;
    title: string;
    desc: string;
  } | null>(null);
  const [secretGatePlayerId, setSecretGatePlayerId] = useState<string | null>(null);

  // Online PeerJS Lobby state
  const [netStatus, setNetStatus] = useState<
    'idle' | 'connecting' | 'open' | 'error' | 'disconnected'
  >('idle');
  const [netDetail, setNetDetail] = useState<string>('');
  const [roomCode, setRoomCode] = useState<string>('');
  const [isHost, setIsHost] = useState<boolean>(false);
  const [onlinePlayers, setOnlinePlayers] = useState<LobbyPlayerConfig[]>([]);
  const [onlineDifficulty, setOnlineDifficulty] = useState<DifficultyId>('standard');

  const peerRef = useRef<PeerRoomManager | null>(null);

  useEffect(() => {
    try {
      setHasSavedSoloGame(Boolean(localStorage.getItem(SOLO_SAVE_KEY)));
      setHasSavedLocalGame(Boolean(localStorage.getItem(LOCAL_SAVE_KEY)));
      const hs = Number(localStorage.getItem(SOLO_HIGHSCORE_KEY) || '0');
      if (!Number.isNaN(hs)) setHighScore(hs);
    } catch {
      // ignore
    }
    return () => {
      peerRef.current?.destroy();
    };
  }, []);

  // Persist Solo & Local Pass & Play games + Solo Highscore
  useEffect(() => {
    if (!state || state.playMode === 'online') return;
    try {
      const saveKey = state.playMode === 'solo' ? SOLO_SAVE_KEY : LOCAL_SAVE_KEY;
      const setHasSave =
        state.playMode === 'solo' ? setHasSavedSoloGame : setHasSavedLocalGame;

      if (state.outcome === 'playing') {
        localStorage.setItem(saveKey, JSON.stringify(state));
        setHasSave(true);
      } else {
        localStorage.removeItem(saveKey);
        setHasSave(false);
        if (state.playMode === 'solo' && state.outcome === 'victory') {
          const total = state.players.reduce((sum, p) => {
            const bonus = evaluatePlayerSecretGoal(state, p.id).fulfilled ? 3 : 0;
            return sum + p.stars + bonus;
          }, 0);
          if (total > highScore) {
            setHighScore(total);
            localStorage.setItem(SOLO_HIGHSCORE_KEY, String(total));
          }
        }
      }
    } catch {
      // ignore
    }
  }, [state, highScore]);

  const dispatchAction = (action: GameAction) => {
    const cur = stateRef.current;
    if (!cur) return;

    if (cur.playMode === 'online' && !peerRef.current?.getIsHost()) {
      peerRef.current?.sendActionToHost(action);
      return;
    }

    const next = applyGameAction(cur, action);
    setState(next);
    if (next.playMode === 'online' && peerRef.current?.getIsHost()) {
      peerRef.current.broadcastState(next);
    }
  };

  const ensurePeerManager = () => {
    if (!peerRef.current) {
      peerRef.current = new PeerRoomManager({
        onStatus: (status, detail) => {
          setNetStatus(status);
          setNetDetail(detail || '');
        },
        onLobbyUpdate: (players, diff) => {
          setOnlinePlayers(players);
          setOnlineDifficulty(diff);
        },
        onStateUpdate: (remoteState) => {
          setState(remoteState);
        },
        onRemoteAction: (action) => {
          const cur = stateRef.current;
          if (!cur) return;
          const next = applyGameAction(cur, action);
          setState(next);
          peerRef.current?.broadcastState(next);
        },
      });
    }
    return peerRef.current;
  };

  const handleStartSoloGame = (difficulty: DifficultyId) => {
    setState(createSoloGameState(difficulty));
  };

  const handleResumeSoloGame = () => {
    try {
      const raw = localStorage.getItem(SOLO_SAVE_KEY);
      if (raw) setState(JSON.parse(raw) as GameState);
    } catch {
      setState(createSoloGameState('standard'));
    }
  };

  const handleHostRoom = (playerName: string, difficulty: DifficultyId) => {
    const mgr = ensurePeerManager();
    mgr.startHost(localPlayerId, playerName, difficulty);
    setRoomCode(mgr.roomCode);
    setIsHost(true);
  };

  const handleJoinRoom = (code: string, playerName: string) => {
    const mgr = ensurePeerManager();
    mgr.joinRoom(code, localPlayerId, playerName);
    setRoomCode(code.trim().toUpperCase());
    setIsHost(false);
  };

  const handleLeaveRoom = () => {
    peerRef.current?.destroy();
    peerRef.current = null;
    setNetStatus('idle');
    setNetDetail('');
    setRoomCode('');
    setIsHost(false);
    setOnlinePlayers([]);
    setState(null);
  };

  const handleStartOnlineGame = () => {
    const connected = onlinePlayers.filter((p) => p.connected !== false);
    if (connected.length < 2) return;
    const initial = createMultiplayerGameState(connected, onlineDifficulty, 'online');
    setState(initial);
    peerRef.current?.broadcastState(initial);
  };

  const handleStartLocalGame = (players: LobbyPlayerConfig[], difficulty: DifficultyId) => {
    setState(createMultiplayerGameState(players, difficulty, 'local'));
  };

  const handleResumeLocalGame = () => {
    try {
      const raw = localStorage.getItem(LOCAL_SAVE_KEY);
      if (raw) setState(JSON.parse(raw) as GameState);
    } catch {
      // ignore
    }
  };

  const handleRestartSameRoster = () => {
    if (!state) return;
    if (state.playMode === 'solo') {
      setState(createSoloGameState(state.difficulty));
      return;
    }
    const roster: LobbyPlayerConfig[] = state.players.map((p) => ({
      id: p.id,
      name: p.name,
      team: p.team,
      color: p.color,
    }));
    const fresh = createMultiplayerGameState(roster, state.difficulty, state.playMode);
    setState(fresh);
    if (fresh.playMode === 'online' && peerRef.current?.getIsHost()) {
      peerRef.current.broadcastState(fresh);
    }
  };

  const openSecretCard = (playerId: string) => {
    if (!state) return;
    const pl = getPlayer(state, playerId);
    const goal = SECRET_GOALS_BY_ID[pl.secretGoalId];
    const evalRes = evaluatePlayerSecretGoal(state, playerId);
    setInspectedCard({
      image: goal.image,
      title: `Mein Geheimnis (${pl.name}): ${goal.title}`,
      desc: `${goal.description} — Stand: ${evalRes.fulfilled ? 'Erfüllt (+3 Sterne bei Sieg!)' : evalRes.progressText}`,
    });
  };

  const handlePeekSecret = (playerId: string) => {
    if (!state) return;
    if (state.playMode === 'local') {
      setSecretGatePlayerId(playerId);
    } else {
      openSecretCard(playerId);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || !chatInput.trim()) return;
    const sender =
      state.playMode === 'online'
        ? state.players.find((p) => p.id === localPlayerId)?.name || 'Spieler'
        : getPlayer(state, state.activePlayerId).name;
    dispatchAction({ type: 'SEND_CHAT', senderName: sender, text: chatInput });
    setChatInput('');
  };

  if (showTutorial && !state) {
    return (
      <TabletopTutorial
        onExit={() => setShowTutorial(false)}
        onStartSolo={() => {
          setShowTutorial(false);
          setState(createSoloGameState('standard'));
        }}
      />
    );
  }

  if (!state) {
    return (
      <>
        <TitleScreen
          initialRoomCode={initialRoomCode}
          hasSavedSoloGame={hasSavedSoloGame}
          hasSavedLocalGame={hasSavedLocalGame}
          highScore={highScore}
          netStatus={netStatus}
          netDetail={netDetail}
          roomCode={roomCode}
          isHost={isHost}
          localPlayerId={localPlayerId}
          onlinePlayers={onlinePlayers}
          onlineDifficulty={onlineDifficulty}
          onStartSoloGame={handleStartSoloGame}
          onResumeSoloGame={handleResumeSoloGame}
          onHostRoom={handleHostRoom}
          onJoinRoom={handleJoinRoom}
          onLeaveRoom={handleLeaveRoom}
          onSetOnlineTeam={(pid, team) => peerRef.current?.setPlayerTeam(pid, team)}
          onSetOnlineDifficulty={(d) => peerRef.current?.setDifficulty(d)}
          onStartOnlineGame={handleStartOnlineGame}
          onStartLocalGame={handleStartLocalGame}
          onResumeLocalGame={handleResumeLocalGame}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenRules={() => setShowRules(true)}
        />
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </>
    );
  }

  const isSolo = state.playMode === 'solo';
  const canAct = canLocalPlayerAct(state, localPlayerId);
  const crystalsCount = state.crystalsCollectedOrder.length;
  const totalStars = state.players.reduce((s, p) => s + p.stars, 0);
  const finaleDoneCount = Object.values(state.finale).filter(Boolean).length;
  const isHostOrLocal = state.playMode !== 'online' || isHost;

  return (
    <div className="game-shell">
      {/* TOP HUD BAR */}
      <header className="top-bar">
        <div className="brand-mini">
          <h2>
            Guardians of the Forest ·{' '}
            {isSolo ? 'Solo' : state.playMode === 'online' ? 'Online' : 'Lokal'}
          </h2>
          {state.playMode === 'online' && (
            <span className="pill crystal" title="Online-Raum-Code">
              <Wifi size={13} /> Raum: {roomCode}
            </span>
          )}
          {state.playMode === 'local' && (
            <span className="pill" title="Lokaler Pass & Play Modus">
              <Users size={13} /> {state.players.length} Spieler
            </span>
          )}
        </div>

        <div className="status-pills">
          <span
            className={`pill witch ${state.shadowPos >= state.maxShadow - 2 ? 'danger' : ''}`}
            title="Die Schattenhexe rückt am Ende jeder Runde 1 Feld vor"
          >
            <Skull size={14} /> Schattenhexe: {state.shadowPos} / {state.maxShadow}
          </span>

          <span className="pill crystal" title="Geborgene Mondkristalle (Felder 12, 19, 33)">
            <Gem size={14} /> Mondkristalle: {crystalsCount} / 3
          </span>

          {allCrystalsCollected(state) && (
            <span className="pill witch">⚡ Finale: {finaleDoneCount} / 3 Prüfungen</span>
          )}

          {isSolo && (
            <span className="pill stars" title="Gesammelte Sterne (zzgl. Geheimziel-Bonus bei Sieg)">
              <Star size={14} fill="#facc15" /> Sterne: {totalStars}
            </span>
          )}

          <span className="pill" title="Verbleibende Karten im Ereignisstapel">
            🃏 Ereignisse: {state.eventDeck.length}
          </span>
        </div>

        <div className="top-bar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowShopPreview(true)}
            title="Auslage des Waldhändlers ansehen"
          >
            <ShoppingBag size={14} /> Waldhändler ({state.shopAvailable.length}/6)
          </button>
          <button type="button" className="icon-btn" onClick={() => setShowRules(true)}>
            <BookOpen size={14} /> Regeln
          </button>
          {isSolo && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setState(createSoloGameState(state.difficulty))}
              title="Neues Solo-Spiel starten"
            >
              <RotateCcw size={14} /> Neu
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              if (state.playMode === 'online') handleLeaveRoom();
              else setState(null);
            }}
            title="Zurück zum Hauptmenü"
          >
            <Home size={14} /> Menü
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="workspace-grid">
        <div className="board-column">
          <GameBoard
            state={state}
            canAct={canAct}
            onSelectMove={(nodeId) => dispatchAction({ type: 'EXECUTE_MOVE', nodeId })}
          />
          <ActionBar
            state={state}
            canAct={canAct}
            onRollMove={() => dispatchAction({ type: 'ROLL_MOVE' })}
            onRerollMoveFeather={() => dispatchAction({ type: 'REROLL_MOVE_FEATHER' })}
            onActionSearch={() => dispatchAction({ type: 'ACTION_SEARCH' })}
            onActionRest={() => dispatchAction({ type: 'ACTION_REST' })}
            onActionTrade={() => dispatchAction({ type: 'ACTION_TRADE' })}
            onActionHelp={() => dispatchAction({ type: 'ACTION_HELP' })}
            onActionExplore={() => dispatchAction({ type: 'ACTION_EXPLORE' })}
            onActionFinale={() => dispatchAction({ type: 'ACTION_FINALE' })}
            onEndTurn={() => dispatchAction({ type: 'END_TURN' })}
          />
        </div>

        <aside className="sidebar">
          <CharacterPanel
            state={state}
            localPlayerId={state.playMode === 'online' ? localPlayerId : null}
            canAct={canAct}
            onUseItem={(charId, itemId) => dispatchAction({ type: 'USE_ITEM', charId, itemId })}
            onSelectTeamPlayer={(playerId) =>
              dispatchAction({ type: 'SELECT_TEAM_PLAYER', playerId })
            }
            onPeekSecret={handlePeekSecret}
            onInspectCard={(image, title, desc) => setInspectedCard({ image, title, desc })}
          />

          <div className="log-panel">
            <h4>
              <span>{isSolo ? 'Abenteuer-Chronik' : 'Chronik & Team-Chat'}</span>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Runde {state.round}
              </span>
            </h4>
            <div className="log-list">
              {state.log.map((entry) => (
                <div key={entry.id} className={`log-item ${entry.tone}`}>
                  <strong style={{ color: 'var(--gold)', marginRight: 5 }}>[R{entry.round}]</strong>
                  {entry.text}
                </div>
              ))}
            </div>
            {!isSolo && (
              <form className="mp-chat-form" onSubmit={handleSendChat}>
                <input
                  type="text"
                  className="mp-chat-input"
                  placeholder="Nachricht ans Team..."
                  value={chatInput}
                  maxLength={120}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="icon-btn" title="Senden">
                  <Send size={13} />
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* INTERACTIVE GAME PROMPT MODAL */}
      <PromptModal
        state={state}
        canAct={canAct}
        onZaubertrankChoice={(choice) => dispatchAction({ type: 'ZAUBERTRANK_CHOICE', choice })}
        onSelectTestKind={(kind) => dispatchAction({ type: 'SELECT_TEST_KIND', kind })}
        onSetResponder={(playerId) => dispatchAction({ type: 'SET_PROMPT_RESPONDER', playerId })}
        onRollTest={(reroll) => dispatchAction({ type: 'ROLL_TEST', reroll })}
        onConfirmTest={() => dispatchAction({ type: 'CONFIRM_TEST' })}
        onResolveEventCard={() => dispatchAction({ type: 'RESOLVE_EVENT_CARD' })}
        onBeaverRemoveLog={(logId) => dispatchAction({ type: 'BEAVER_REMOVE_LOG', logId })}
        onDornenfalleChoice={(bearIntercept) =>
          dispatchAction({ type: 'DORNENFALLE_CHOICE', bearIntercept })
        }
        onAnswerRiddle={(answer) => dispatchAction({ type: 'ANSWER_RIDDLE', answer })}
        onFinishRiddle={() => dispatchAction({ type: 'FINISH_RIDDLE' })}
        onTimedChallengeResult={(success, detail) =>
          dispatchAction({ type: 'TIMED_CHALLENGE_RESULT', success, detail })
        }
        onDwarfChoice={(help) => dispatchAction({ type: 'DWARF_CHOICE', help })}
        onFishSwap={(give, get) => dispatchAction({ type: 'FISH_SWAP', give, get })}
        onToadSwap={(action) => dispatchAction({ type: 'TOAD_SWAP', action })}
        onEventRewardChoice={(reward) => dispatchAction({ type: 'EVENT_REWARD_CHOICE', reward })}
        onDamageChoice={(useAmulet) => dispatchAction({ type: 'DAMAGE_CHOICE', useAmulet })}
        onWitchAdvanceChoice={(useLanternHolder: CharacterId | null) =>
          dispatchAction({ type: 'WITCH_ADVANCE_CHOICE', useLanternHolder })
        }
        onBuyItem={(itemId) => dispatchAction({ type: 'BUY_ITEM', itemId })}
        onCloseOptionalPrompt={() => dispatchAction({ type: 'CLOSE_OPTIONAL_PROMPT' })}
        onHelpChoice={(kind) => dispatchAction({ type: 'HELP_CHOICE', kind })}
        onStartFinaleTrial={(trial) => dispatchAction({ type: 'START_FINALE_TRIAL', trial })}
      />

      {/* GAME OVER MODAL */}
      <GameOverModal
        state={state}
        isHostOrLocal={isHostOrLocal}
        onPlayAgain={handleRestartSameRoster}
        onBackToTitle={() => {
          if (state.playMode === 'online') handleLeaveRoom();
          else setState(null);
        }}
      />

      {/* PASS & PLAY PRIVACY GATE FOR SECRET GOAL */}
      {secretGatePlayerId && (
        <div className="modal-backdrop" onClick={() => setSecretGatePlayerId(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: 460, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <Lock size={34} color="var(--gold)" style={{ marginBottom: 8 }} />
            <h2 className="modal-title">
              Geheimziel von {getPlayer(state, secretGatePlayerId).name}
            </h2>
            <p className="modal-desc">
              Achtung! Schaut gerade nur{' '}
              <strong>{getPlayer(state, secretGatePlayerId).name}</strong> auf den Bildschirm?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const pid = secretGatePlayerId;
                  setSecretGatePlayerId(null);
                  openSecretCard(pid);
                }}
              >
                Ja, geheim anzeigen
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSecretGatePlayerId(null)}
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* READ-ONLY WALDHÄNDLER PREVIEW */}
      {showShopPreview && (
        <div className="modal-backdrop" onClick={() => setShowShopPreview(false)}>
          <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <div>
                <h2 className="modal-title" style={{ margin: 0 }}>
                  Auslage des Waldhändlers
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Zum Kaufen betritt das Pilzdorf (Felder 10–14) und wählt die Aktion „Handeln“.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowShopPreview(false)}
              >
                <X size={16} /> Schließen
              </button>
            </div>

            <div className="shop-grid">
              {ITEM_ORDER.map((itemId) => {
                const item = ITEM_CARDS[itemId];
                const avail = state.shopAvailable.includes(itemId);
                return (
                  <div key={itemId} className={`shop-slot ${!avail ? 'sold-out' : ''}`}>
                    <img src={item.image} alt={item.name} />
                    {!avail && <div className="sold-out-stamp">AUSVERKAUFT</div>}
                    <strong style={{ color: 'var(--gold)', fontSize: '0.85rem' }}>
                      {item.name} ({item.cost} 🪙)
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {item.description}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CARD INSPECTOR LIGHTBOX */}
      {inspectedCard && (
        <div className="modal-backdrop" onClick={() => setInspectedCard(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-split">
              <div className="card-artwork-frame">
                <img src={inspectedCard.image} alt={inspectedCard.title} />
              </div>
              <div>
                <h2 className="modal-title">{inspectedCard.title}</h2>
                <p className="modal-desc">{inspectedCard.desc}</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setInspectedCard(null)}
                >
                  Schließen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
}
