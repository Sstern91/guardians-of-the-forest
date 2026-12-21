import React, { useState } from 'react';
import {
  BOARD_NODES,
  FIELD_TYPE_INFO,
  HERZ_CRYSTAL_SLOTS,
  LOG_BARRIERS,
  REGION_NAMES,
  SHADOW_TRACK_COORDS,
} from '../game/boardData';
import { allCrystalsCollected } from '../game/engine';
import { GameState, MoveOption, NodeId } from '../game/types';

interface GameBoardProps {
  state: GameState;
  canAct: boolean;
  onSelectMove: (nodeId: NodeId) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({ state, canAct, onSelectMove }) => {
  const [hoveredNodeId, setHoveredNodeId] = useState<NodeId | null>(null);

  const isSelectingMove =
    canAct && (state.phase === 'select_move' || state.phase === 'bonus_move') && !state.prompt;

  const moveMap = new Map<NodeId, MoveOption>();
  if (isSelectingMove) {
    for (const opt of state.moveOptions) {
      moveMap.set(opt.nodeId, opt);
    }
  }

  const bearNode = BOARD_NODES[state.characters.bear.position];
  const hareNode = BOARD_NODES[state.characters.hare.position];
  const sameSpot = state.characters.bear.position === state.characters.hare.position;

  const clampedShadow = Math.min(state.shadowPos, SHADOW_TRACK_COORDS.length - 1);
  const witchCoord = SHADOW_TRACK_COORDS[clampedShadow];
  const shadowRatio = Math.min(1, state.shadowPos / state.maxShadow);
  const finaleOpen = allCrystalsCollected(state);

  const hoveredNode = hoveredNodeId ? BOARD_NODES[hoveredNodeId] : null;
  const hoveredMoveOpt = hoveredNodeId ? moveMap.get(hoveredNodeId) : null;

  // Build SVG preview paths for hovered reachable node or shortcut hints
  const previewPath = hoveredMoveOpt && hoveredMoveOpt.path.length > 1 ? hoveredMoveOpt.path : null;

  return (
    <div className="board-frame">
      <img
        src="./assets/spielplan.webp"
        alt="Spielplan Guardians of the Forest"
        className="board-img"
        draggable={false}
      />

      {/* Atmospheric darkening as Schattenhexe advances */}
      <div
        className="board-shadow-vignette"
        style={{
          background: `radial-gradient(circle at 50% 48%, transparent 32%, rgba(42, 8, 69, ${0.15 + shadowRatio * 0.42}) 100%)`,
        }}
      />

      {/* SVG path preview for moves & shortcuts */}
      <svg className="board-svg-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
        {isSelectingMove &&
          state.moveOptions
            .filter((o) => o.usedShortcut && o.path.length >= 2)
            .map((o) => {
              const pts = o.path
                .map((id) => `${BOARD_NODES[id].x},${BOARD_NODES[id].y}`)
                .join(' ');
              return (
                <polyline
                  key={`sc_${o.nodeId}`}
                  points={pts}
                  fill="none"
                  stroke="rgba(52, 211, 153, 0.65)"
                  strokeWidth="0.45"
                  strokeDasharray="1.1 0.8"
                />
              );
            })}

        {previewPath && (
          <polyline
            points={previewPath
              .map((id) => `${BOARD_NODES[id].x},${BOARD_NODES[id].y}`)
              .join(' ')}
            fill="none"
            stroke="#fde047"
            strokeWidth="0.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>

      {finaleOpen && state.outcome === 'playing' && (
        <div className="finale-banner-on-board">
          ✨ Alle 3 Mondkristalle vereint! Betretet das Herz des Waldes für das Finale!
        </div>
      )}

      {/* Mondkristalle still on the 3 crystal fields */}
      {(['12', '19', '33'] as const).map((fieldKey) => {
        if (!state.crystalsOnBoard[fieldKey]) return null;
        const n = BOARD_NODES[fieldKey];
        return (
          <div
            key={`crystal_${fieldKey}`}
            className="crystal-gem"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            title={`Mondkristall auf Feld ${fieldKey}`}
          >
            <div className="crystal-gem-orb">💎</div>
          </div>
        );
      })}

      {/* Collected Mondkristalle glowing in the 3 altar badges of Das Herz des Waldes */}
      {state.crystalsCollectedOrder.map((entry, idx) => {
        const slot = HERZ_CRYSTAL_SLOTS[idx];
        if (!slot) return null;
        return (
          <div
            key={`herz_crystal_${entry.field}`}
            className="crystal-gem"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
            title={`Geborgener Mondkristall (Feld ${entry.field})`}
          >
            <div className="crystal-gem-orb collected">💎</div>
          </div>
        );
      })}

      {/* Baumstamm barrier status badges */}
      {LOG_BARRIERS.map((log) => {
        const isBroken = state.brokenLogs.includes(log.id);
        return (
          <div
            key={log.id}
            className={`log-badge ${isBroken ? 'broken' : 'intact'}`}
            style={{ left: `${log.x}%`, top: `${log.y}%` }}
            title={isBroken ? `${log.label} – Weg ist frei!` : `${log.label} – Nur der Bär kann hindurch`}
          >
            {isBroken ? '✓ Frei' : '🪵 Zu'}
          </div>
        );
      })}

      {/* Schattenhexe token on 0..8 track */}
      <div
        className="witch-token"
        style={{ left: `${witchCoord.x}%`, top: `${witchCoord.y}%` }}
        title={`Schattenhexe auf Feld ${state.shadowPos} von ${state.maxShadow}`}
      >
        <img src="./assets/token_witch.webp" alt="Schattenhexe" />
      </div>

      {/* Inspectable hover areas for all board nodes */}
      {Object.values(BOARD_NODES).map((node) => {
        if (moveMap.has(node.id)) return null;
        return (
          <button
            key={`inspect_${node.id}`}
            type="button"
            className="field-inspect-dot"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            onMouseEnter={() => setHoveredNodeId(node.id)}
            onMouseLeave={() => setHoveredNodeId(null)}
            aria-label={node.label}
          />
        );
      })}

      {/* Bär & Hase pawns */}
      <div
        className={`pawn bear ${state.activeCharacter === 'bear' ? 'active' : ''}`}
        style={{
          left: `${bearNode.x + (sameSpot ? -2.2 : 0)}%`,
          top: `${bearNode.y}%`,
        }}
        title={`Der Bär (${bearNode.label})`}
      >
        <img src="./assets/token_bear.webp" alt="Der Bär" />
        <span className="pawn-label">BÄR</span>
      </div>

      <div
        className={`pawn hare ${state.activeCharacter === 'hare' ? 'active' : ''}`}
        style={{
          left: `${hareNode.x + (sameSpot ? 2.2 : 0)}%`,
          top: `${hareNode.y}%`,
        }}
        title={`Der Hase (${hareNode.label})`}
      >
        <img src="./assets/token_hare.webp" alt="Der Hase" />
        <span className="pawn-label">HASE</span>
      </div>

      {/* Clickable reachable movement targets */}
      {isSelectingMove &&
        state.moveOptions.map((opt) => {
          const node = BOARD_NODES[opt.nodeId];
          const isStay = opt.steps === 0;
          const isHerz = opt.nodeId === 'herz';
          return (
            <button
              key={`move_${opt.nodeId}`}
              type="button"
              className={`move-target ${opt.usedShortcut ? 'shortcut' : ''} ${isStay ? 'stay' : ''} ${isHerz ? 'herz-portal' : ''}`}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onClick={() => onSelectMove(opt.nodeId)}
              onMouseEnter={() => setHoveredNodeId(opt.nodeId)}
              onMouseLeave={() => setHoveredNodeId(null)}
              title={`${node.label} (${isStay ? 'Stehen bleiben' : `${opt.steps} Felder`})`}
            >
              {isStay ? '•' : isHerz ? 'HERZ' : opt.usedShortcut ? `⚡${opt.steps}` : opt.steps}
            </button>
          );
        })}

      {/* Hover Tooltip */}
      {hoveredNode && (
        <div className="field-tooltip">
          <strong>
            {hoveredNode.label} · {FIELD_TYPE_INFO[hoveredNode.type].name}
          </strong>
          <small>
            {REGION_NAMES[hoveredNode.region]}
            {hoveredNode.isPilzdorf ? ' · Waldhändler (Handeln möglich)' : ''}
          </small>
          <p>{FIELD_TYPE_INFO[hoveredNode.type].description}</p>
          {hoveredMoveOpt && (
            <p style={{ color: '#fde047', marginTop: 4, fontWeight: 600 }}>
              {hoveredMoveOpt.steps === 0
                ? 'Klicken: Stehen bleiben (Feldeffekt wird nicht ausgelöst)'
                : `Klicken: ${hoveredMoveOpt.steps} ${hoveredMoveOpt.steps === 1 ? 'Schritt' : 'Schritte'} ziehen${hoveredMoveOpt.usedShortcut ? ' (Hasen-Abkürzung!)' : ''}${hoveredMoveOpt.breaksLogs.length > 0 ? ' · Bär räumt Baumstamm!' : ''}`}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
