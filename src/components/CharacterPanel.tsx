import React from 'react';
import { Coins, Eye, Heart, Lock, Shield, Sparkles, Star } from 'lucide-react';
import { BOARD_NODES, REGION_NAMES } from '../game/boardData';
import { evaluatePlayerSecretGoal, ITEM_CARDS, SECRET_GOALS_BY_ID } from '../game/cardsData';
import { getTeamPlayers } from '../game/engine';
import { CharacterId, GameState, ItemId } from '../game/types';

interface CharacterPanelProps {
  state: GameState;
  localPlayerId: string | null;
  canAct: boolean;
  onUseItem: (charId: CharacterId, itemId: ItemId) => void;
  onSelectTeamPlayer: (playerId: string) => void;
  onPeekSecret: (playerId: string) => void;
  onInspectCard: (image: string, title: string, desc: string) => void;
}

export const CharacterPanel: React.FC<CharacterPanelProps> = ({
  state,
  localPlayerId,
  canAct,
  onUseItem,
  onSelectTeamPlayer,
  onPeekSecret,
  onInspectCard,
}) => {
  const isSolo = state.playMode === 'solo';
  const localPlayer =
    state.playMode === 'online' && localPlayerId
      ? state.players.find((p) => p.id === localPlayerId) || null
      : null;

  const renderTeamCard = (charId: CharacterId) => {
    const ch = state.characters[charId];
    const teamPlayers = getTeamPlayers(state, charId);
    const soloPlayer = teamPlayers[0];
    const isActive = state.activeCharacter === charId && state.outcome === 'playing';
    const node = BOARD_NODES[ch.position];

    const canUseAnytime =
      !state.prompt &&
      state.outcome === 'playing' &&
      (state.playMode !== 'online' || localPlayer?.team === charId);

    const soloGoal = isSolo && soloPlayer ? SECRET_GOALS_BY_ID[soloPlayer.secretGoalId] : null;
    const soloGoalEval = isSolo && soloPlayer ? evaluatePlayerSecretGoal(state, soloPlayer.id) : null;

    return (
      <div
        key={charId}
        className={`char-card ${isActive ? (charId === 'bear' ? 'active-bear' : 'active-hare') : ''}`}
      >
        <div className="char-header">
          <img
            src={charId === 'bear' ? './assets/token_bear.webp' : './assets/token_hare.webp'}
            alt={ch.name}
            className="char-avatar"
            onClick={() =>
              onInspectCard(
                charId === 'bear' ? './assets/cards/card_53.webp' : './assets/cards/card_55.webp',
                ch.name,
                charId === 'bear'
                  ? 'Kraft +2 · 1 Kraft-Wiederholung pro Runde · Kann Baumstämme zur Seite heben.'
                  : 'Geschick +2 · 1 Geschick-Wiederholung pro Runde · Kann Abkürzungen durch das Herz des Waldes nehmen.'
              )
            }
            style={{ cursor: 'pointer' }}
            title="Klicken um Charakterkarte anzusehen"
          />
          <div className="char-title-row">
            <h4>
              {isSolo ? ch.name : `Team ${charId === 'bear' ? 'Bär' : 'Hase'}`}
              {isActive && <span className="active-tag">AM ZUG</span>}
            </h4>
            <div className="char-meta">
              {node.label} · {REGION_NAMES[node.region]}
            </div>
          </div>
        </div>

        <div className="stats-row">
          <div className="hearts-group" title={`Lebensherzen: ${ch.hearts} / ${ch.maxHearts}`}>
            {[0, 1, 2].map((idx) => (
              <Heart
                key={idx}
                size={18}
                fill={idx < ch.hearts ? '#f43f5e' : 'transparent'}
                color={idx < ch.hearts ? '#fb7185' : '#475569'}
              />
            ))}
          </div>

          <div className="stat-pair">
            <span
              style={{ color: '#fbbf24', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title="Waldmünzen"
            >
              <Coins size={15} /> {ch.coins}
            </span>
            {isSolo && soloPlayer && (
              <span
                style={{ color: '#fef08a', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                title="Gesammelte Sterne"
              >
                <Star size={15} fill="#facc15" /> {soloPlayer.stars}
              </span>
            )}
          </div>
        </div>

        {/* Multiplayer Team Members */}
        {!isSolo && (
          <div className="mp-team-members">
            {teamPlayers.map((p) => {
              const isActing = isActive && state.activePlayerId === p.id;
              const isMe = p.id === localPlayerId;
              const canSwitchTo =
                isActive &&
                canAct &&
                teamPlayers.length > 1 &&
                !isActing &&
                !state.prompt &&
                (state.phase === 'roll_move' || state.phase === 'choose_action');
              return (
                <div key={p.id} className={`mp-member-pill ${isActing ? 'acting' : ''}`}>
                  <span className="mp-member-left">
                    <span className="mp-color-dot" style={{ background: p.color }} />
                    <strong>
                      {p.name}
                      {isMe ? ' (Du)' : ''}
                    </strong>
                    {isActing && (
                      <span className="mp-acting-dot" title="Handelt gerade">
                        ●
                      </span>
                    )}
                  </span>
                  <span className="mp-member-right">
                    <span
                      style={{
                        color: '#fef08a',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      <Star size={12} fill="#facc15" /> {p.stars}
                    </span>
                    {canSwitchTo && (
                      <button
                        type="button"
                        className="mp-switch-btn"
                        onClick={() => onSelectTeamPlayer(p.id)}
                        title={`${p.name} übernimmt diesen Zug`}
                      >
                        Dran
                      </button>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="ability-tags">
          <span className="mini-tag good">
            {charId === 'bear' ? 'Kraft +2 · 🪵 Baumstämme' : 'Geschick +2 · ⚡ Abkürzungen'}
          </span>
          <span className={`mini-tag ${ch.rerollUsedThisRound ? '' : 'good'}`}>
            {ch.rerollUsedThisRound ? 'Wiederholung genutzt' : 'Wiederholung bereit'}
          </span>
          {ch.compassBonus && <span className="mini-tag warn">🧭 Kompass +3</span>}
          {ch.fogDebuff && <span className="mini-tag bad">🌫️ Nebel (max. 3)</span>}
          {ch.skipNextTurn && <span className="mini-tag bad">💤 Setzt 1 Zug aus</span>}
        </div>

        {ch.items.length > 0 && (
          <div className="items-shelf">
            {ch.items.map((itemId) => {
              const item = ITEM_CARDS[itemId];
              const isHeil = itemId === 'heiltrank';
              const isKompass = itemId === 'kompass';
              const isPilz = itemId === 'zauberpilz';
              const isActiveUsable =
                canUseAnytime &&
                ((isHeil && ch.hearts < ch.maxHearts) ||
                  (isKompass && !ch.compassBonus) ||
                  (isPilz &&
                    charId === state.activeCharacter &&
                    (state.phase === 'choose_action' || state.phase === 'roll_move')));

              if (isHeil || isKompass || isPilz) {
                return (
                  <button
                    key={itemId}
                    type="button"
                    className="item-pill"
                    disabled={!isActiveUsable}
                    onClick={() => onUseItem(charId, itemId)}
                    title={`${item.name}: ${item.description}`}
                  >
                    <Sparkles size={12} />
                    {item.name} einsetzen
                  </button>
                );
              }
              return (
                <button
                  key={itemId}
                  type="button"
                  className="item-pill passive"
                  onClick={() => onInspectCard(item.image, item.name, item.description)}
                  title={`${item.name} (löst automatisch aus): ${item.description}`}
                >
                  <Shield size={12} />
                  {item.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Solo mode: direct Geheimziel bar inside each hero card */}
        {isSolo && soloPlayer && soloGoal && soloGoalEval && (
          <div className="secret-goal-bar">
            <span>
              Geheimziel: <strong>{soloGoal.title}</strong>{' '}
              {soloGoalEval.fulfilled ? '✅' : `(${soloGoalEval.progressText})`}
            </span>
            <button type="button" onClick={() => onPeekSecret(soloPlayer.id)}>
              <Eye size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
              Karte
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {renderTeamCard('bear')}
      {renderTeamCard('hare')}

      {/* Multiplayer Private Secret Goal Box */}
      {!isSolo && (
        <div className="char-card mp-secret-panel">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}
          >
            <strong
              style={{
                color: 'var(--gold)',
                fontSize: '0.86rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Lock size={14} /> Mein Geheimnis (Privat)
            </strong>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>+3 ★ bei Sieg</span>
          </div>

          {state.playMode === 'online' && localPlayer ? (
            (() => {
              const goal = SECRET_GOALS_BY_ID[localPlayer.secretGoalId];
              const evalRes = evaluatePlayerSecretGoal(state, localPlayer.id);
              return (
                <div className="secret-goal-bar">
                  <span>
                    <strong>{goal?.title}</strong>{' '}
                    {evalRes.fulfilled ? '✅' : `(${evalRes.progressText})`}
                  </span>
                  <button type="button" onClick={() => onPeekSecret(localPlayer.id)}>
                    <Eye size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                    Karte
                  </button>
                </div>
              );
            })()
          ) : (
            <div>
              <p style={{ margin: '0 0 8px', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Tippe deinen Namen an, um dein persönliches Geheimziel geheim anzusehen:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {state.players.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="item-pill"
                    onClick={() => onPeekSecret(p.id)}
                  >
                    <span className="mp-color-dot" style={{ background: p.color }} />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
