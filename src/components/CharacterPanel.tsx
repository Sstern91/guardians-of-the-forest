import React from 'react';
import { Coins, Eye, Heart, Shield, Sparkles, Star } from 'lucide-react';
import { BOARD_NODES, REGION_NAMES } from '../game/boardData';
import { evaluateSecretGoal, ITEM_CARDS, SECRET_GOALS_BY_ID } from '../game/cardsData';
import { CharacterId, GameState, ItemId } from '../game/types';

interface CharacterPanelProps {
  state: GameState;
  onUseItem: (charId: CharacterId, itemId: ItemId) => void;
  onPeekSecret: (charId: CharacterId) => void;
  onInspectCard: (image: string, title: string, desc: string) => void;
}

export const CharacterPanel: React.FC<CharacterPanelProps> = ({
  state,
  onUseItem,
  onPeekSecret,
  onInspectCard,
}) => {
  const renderCard = (charId: CharacterId) => {
    const ch = state.characters[charId];
    const isActive = state.activeCharacter === charId && state.outcome === 'playing';
    const node = BOARD_NODES[ch.position];
    const goal = SECRET_GOALS_BY_ID[ch.secretGoalId];
    const goalEval = evaluateSecretGoal(state, charId);

    const canUseAnytime = !state.prompt && state.outcome === 'playing';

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
              {ch.name}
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
            <span
              style={{ color: '#fef08a', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title="Gesammelte Sterne"
            >
              <Star size={15} fill="#facc15" /> {ch.stars}
            </span>
          </div>
        </div>

        <div className="ability-tags">
          <span className="mini-tag good">
            {charId === 'bear' ? 'Kraft +2 · 🪵 Baumstämme' : 'Geschick +2 · ⚡ Abkürzungen'}
          </span>
          <span className={`mini-tag ${ch.rerollUsedThisRound ? '' : 'good'}`}>
            {ch.rerollUsedThisRound ? 'Wiederholung genutzt' : 'Wiederholung bereit'}
          </span>
          {ch.compassBonus && <span className="mini-tag warn">🧭 Kompass +3 aktiv</span>}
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

        <div className="secret-goal-bar">
          <span>
            Geheimziel: <strong>{goal?.title}</strong>{' '}
            {goalEval.fulfilled ? '✅' : `(${goalEval.progressText})`}
          </span>
          <button type="button" onClick={() => onPeekSecret(charId)}>
            <Eye size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
            Karte
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderCard('bear')}
      {renderCard('hare')}
    </>
  );
};
