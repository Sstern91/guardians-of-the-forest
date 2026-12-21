import React from 'react';
import {
  Compass,
  Dices,
  Feather,
  Handshake,
  Heart,
  Hourglass,
  Search,
  ShoppingBag,
  SkipForward,
  Sparkles,
  Swords,
} from 'lucide-react';
import { BOARD_NODES } from '../game/boardData';
import { allCrystalsCollected, getPlayer } from '../game/engine';
import { GameState } from '../game/types';

interface ActionBarProps {
  state: GameState;
  canAct: boolean;
  onRollMove: () => void;
  onRerollMoveFeather: () => void;
  onActionSearch: () => void;
  onActionRest: () => void;
  onActionTrade: () => void;
  onActionHelp: () => void;
  onActionExplore: () => void;
  onActionFinale: () => void;
  onEndTurn: () => void;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  state,
  canAct,
  onRollMove,
  onRerollMoveFeather,
  onActionSearch,
  onActionRest,
  onActionTrade,
  onActionHelp,
  onActionExplore,
  onActionFinale,
  onEndTurn,
}) => {
  const charId = state.activeCharacter;
  const ch = state.characters[charId];
  const activePlayer = getPlayer(state, state.activePlayerId);
  const other = state.characters[charId === 'bear' ? 'hare' : 'bear'];
  const currentNode = BOARD_NODES[ch.position];

  const inPilzdorf = Boolean(currentNode.isPilzdorf) && state.shopAvailable.length > 0;
  const sameLocation = ch.position === other.position;
  const canRest = ch.hearts < ch.maxHearts;
  const canFinale = ch.position === 'herz' && allCrystalsCollected(state);
  const canHelp = sameLocation && (ch.coins > 0 || other.hearts < other.maxHearts);

  const phaseText = (() => {
    if (state.outcome !== 'playing') return 'Das Abenteuer ist beendet.';
    if (!canAct) {
      return `Warte auf ${activePlayer.name} (Team ${charId === 'bear' ? 'Bär' : 'Hase'})...`;
    }
    if (state.phase === 'roll_move') {
      return `Schritt 1: ${activePlayer.name} würfelt für ${ch.name} und zieht bis zu so viele Felder vor.`;
    }
    if (state.phase === 'select_move') {
      return `Schritt 1: Wähle ein markiertes Zielfeld auf dem Spielplan (bis zu ${state.moveRollTotal} Felder).`;
    }
    if (state.phase === 'bonus_move') {
      return state.bonusMoveLabel || 'Wähle dein Bonus-Zielfeld auf dem Spielplan.';
    }
    if (state.phase === 'resolve_field') {
      return 'Schritt 2: Führe den Effekt des Zielfelds aus.';
    }
    return `Schritt 3: ${activePlayer.name} wählt genau eine Aktion für diesen Zug.`;
  })();

  return (
    <div className="action-bar">
      <div className="turn-banner">
        <img
          src={charId === 'bear' ? './assets/token_bear.webp' : './assets/token_hare.webp'}
          alt={ch.name}
          className="turn-avatar"
        />
        <div>
          <h3>
            Runde {state.round} ·{' '}
            {state.playMode === 'solo'
              ? `${ch.name} ist am Zug`
              : `${activePlayer.name} (${ch.name}) ist am Zug`}
          </h3>
          <p>{phaseText}</p>
        </div>
      </div>

      <div className="action-buttons">
        {!canAct && state.outcome === 'playing' && (
          <span className="pill witch">
            <Hourglass size={14} /> Team {charId === 'bear' ? 'Bär' : 'Hase'} handelt...
          </span>
        )}

        {canAct && state.phase === 'roll_move' && !state.prompt && state.outcome === 'playing' && (
          <button type="button" className="btn-primary" onClick={onRollMove}>
            <Dices size={19} />
            Bewegung würfeln (1W6)
            {ch.compassBonus ? ' +3' : ''}
            {ch.fogDebuff ? ' (max. 3)' : ''}
          </button>
        )}

        {canAct && state.phase === 'select_move' && !state.prompt && (
          <>
            <div className="die-badge" title={`Gewürfelt: ${state.moveRollRaw}`}>
              {state.moveRollTotal}
            </div>
            {ch.items.includes('zauberfeder') && (
              <button
                type="button"
                className="btn-magic"
                onClick={onRerollMoveFeather}
                title="Wirf den Bewegungswurf erneut (Zauberfeder wird verbraucht)"
              >
                <Feather size={16} />
                Zauberfeder (Neu würfeln)
              </button>
            )}
          </>
        )}

        {canAct && state.phase === 'choose_action' && !state.prompt && state.outcome === 'playing' && (
          <>
            {canFinale && (
              <button type="button" className="action-chip finale" onClick={onActionFinale}>
                <Swords size={16} />
                Final-Prüfung ablegen!
              </button>
            )}

            <button
              type="button"
              className="action-chip"
              onClick={onActionSearch}
              title="Würfle 4–6 für 1 Waldmünze"
            >
              <Search size={15} />
              Suchen (4–6)
            </button>

            <button
              type="button"
              className={`action-chip ${canRest ? 'highlight' : ''}`}
              disabled={!canRest}
              onClick={onActionRest}
              title="Stellt 1 verlorenes Lebensherz wieder her (max. 3)"
            >
              <Heart size={15} />
              Ausruhen (+1 ♥)
            </button>

            <button
              type="button"
              className={`action-chip ${inPilzdorf ? 'highlight' : ''}`}
              disabled={!inPilzdorf}
              onClick={onActionTrade}
              title={
                inPilzdorf
                  ? 'Kaufe eine Wald-Gegenstandskarte beim Waldhändler'
                  : 'Nur im Pilzdorf (Felder 10–14) möglich'
              }
            >
              <ShoppingBag size={15} />
              Handeln
            </button>

            <button
              type="button"
              className={`action-chip ${canHelp ? 'highlight' : ''}`}
              disabled={!canHelp}
              onClick={onActionHelp}
              title={
                sameLocation
                  ? `Gib ${other.name} 1 Waldmünze oder heile 1 Herz`
                  : 'Nur möglich, wenn Bär & Hase auf demselben Feld stehen'
              }
            >
              <Handshake size={15} />
              Helfen
            </button>

            <button
              type="button"
              className="action-chip"
              onClick={onActionExplore}
              title="Ziehe eine Ereigniskarte (bei Rätseln/Waldbewohnern darf ein anderer Spieler übernehmen!)"
            >
              <Compass size={15} />
              Erkunden
            </button>

            <button
              type="button"
              className="action-chip"
              onClick={onEndTurn}
              title="Zug ohne Aktion beenden"
            >
              <SkipForward size={15} />
              Zug beenden
            </button>
          </>
        )}

        {canAct && state.phase === 'bonus_move' && (
          <span className="pill stars">
            <Sparkles size={14} /> Wähle dein Zielfeld auf der Karte!
          </span>
        )}
      </div>
    </div>
  );
};
