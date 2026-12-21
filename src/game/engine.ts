import {
  BOARD_NODES,
  DIFFICULTIES,
  HARE_SHORTCUTS,
  HERZ_ENTRANCES,
  LOG_BARRIERS,
} from './boardData';
import { EVENT_CARDS, EVENT_CARDS_BY_ID, ITEM_CARDS, ITEM_ORDER, SECRET_GOALS } from './cardsData';
import {
  ActiveTest,
  CharacterId,
  CharacterState,
  DifficultyId,
  EventCard,
  GameState,
  ItemId,
  LobbyPlayerConfig,
  LogEntry,
  MoveOption,
  NodeId,
  PlayerState,
  PlayMode,
  TestKind,
  TurnPhase,
} from './types';

export const PLAYER_COLORS = [
  '#f59e0b',
  '#34d399',
  '#38bdf8',
  '#f472b6',
  '#a78bfa',
  '#fb7185',
];

let uidCounter = 1;
function uid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${Date.now()}_${uidCounter}`;
}

export function rollD6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function addLog(
  state: GameState,
  text: string,
  tone: LogEntry['tone'] = 'info'
): GameState {
  const entry: LogEntry = { id: uid('log'), round: state.round, text, tone };
  return {
    ...state,
    log: [entry, ...state.log].slice(0, 100),
  };
}

export function getPlayer(state: GameState, playerId: string): PlayerState {
  return state.players.find((p) => p.id === playerId) || state.players[0];
}

export function getTeamPlayers(state: GameState, team: CharacterId): PlayerState[] {
  return state.players.filter((p) => p.team === team);
}

export function updatePlayer(
  state: GameState,
  playerId: string,
  updater: (p: PlayerState) => PlayerState
): GameState {
  return {
    ...state,
    players: state.players.map((p) => (p.id === playerId ? updater(p) : p)),
  };
}

export function allCrystalsCollected(state: GameState): boolean {
  return (
    !state.crystalsOnBoard['12'] &&
    !state.crystalsOnBoard['19'] &&
    !state.crystalsOnBoard['33']
  );
}

export function getCharBonus(charId: CharacterId, kind: TestKind): number {
  if (charId === 'bear' && kind === 'kraft') return 2;
  if (charId === 'hare' && kind === 'geschick') return 2;
  return 0;
}

export function createMultiplayerGameState(
  lobbyPlayers: LobbyPlayerConfig[],
  difficultyId: DifficultyId = 'standard',
  playMode: PlayMode = 'local'
): GameState {
  const diff = DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[0];
  const shuffledGoals = shuffle(SECRET_GOALS);
  const deck = shuffle(EVENT_CARDS.map((c) => c.id));

  // Ensure both teams have at least 1 player
  const normalized = lobbyPlayers.map((lp, idx) => ({
    ...lp,
    color: lp.color || PLAYER_COLORS[idx % PLAYER_COLORS.length],
  }));
  const hasBear = normalized.some((p) => p.team === 'bear');
  const hasHare = normalized.some((p) => p.team === 'hare');
  if (!hasBear && normalized.length > 0) normalized[0].team = 'bear';
  if (!hasHare && normalized.length > 1) normalized[normalized.length - 1].team = 'hare';

  const players: PlayerState[] = normalized.map((lp, idx) => ({
    id: lp.id,
    name: lp.name.trim() || `Spieler ${idx + 1}`,
    team: lp.team,
    color: lp.color,
    stars: 0,
    secretGoalId: shuffledGoals[idx % shuffledGoals.length].id,
    regionsVisited: ['fluesterwald'],
    treesIdentified: 0,
    helpActionsUsed: 0,
    dangerTestsPassed: 0,
    testsPassed: 0,
    itemsBought: 0,
    crystalsCollected: 0,
    coinsSpentOnHelpOrItems: 0,
    rolledSix: false,
  }));

  const firstBearPlayer = players.find((p) => p.team === 'bear') || players[0];

  const makeChar = (id: CharacterId, name: string): CharacterState => ({
    id,
    name,
    position: 'zuhause',
    hearts: 3,
    maxHearts: 3,
    coins: diff.startingCoins,
    items: [],
    rerollUsedThisRound: false,
    skipNextTurn: false,
    fogDebuff: false,
    compassBonus: false,
  });

  const bearNames = players
    .filter((p) => p.team === 'bear')
    .map((p) => p.name)
    .join(', ');
  const hareNames = players
    .filter((p) => p.team === 'hare')
    .map((p) => p.name)
    .join(', ');

  return {
    started: true,
    playMode,
    difficulty: diff.id,
    round: 1,
    activeCharacter: 'bear',
    activePlayerId: firstBearPlayer.id,
    teamTurnIndex: { bear: 0, hare: 0 },
    phase: 'roll_move',
    shadowPos: 0,
    maxShadow: diff.maxShadow,
    players,
    characters: {
      bear: makeChar('bear', 'Der Bär'),
      hare: makeChar('hare', 'Der Hase'),
    },
    crystalsOnBoard: { '12': true, '19': true, '33': true },
    crystalsCollectedOrder: [],
    brokenLogs: [],
    shopAvailable: [...ITEM_ORDER],
    eventDeck: deck,
    eventDiscard: [],
    moveRollRaw: null,
    moveRollTotal: null,
    moveOptions: [],
    bonusMoveLabel: null,
    actionTakenThisTurn: false,
    prompt: null,
    afterPromptPhase: null,
    finale: { wurzeln: null, zauber: null, kristalle: null },
    outcome: 'playing',
    log: [
      {
        id: uid('log'),
        round: 1,
        text: `Das Abenteuer beginnt! Team Bär (${bearNames}) & Team Hase (${hareNames}) treten gemeinsam gegen die Schattenhexe an. ${firstBearPlayer.name} (Der Bär) beginnt!`,
        tone: 'magic',
      },
    ],
  };
}

export function createSoloGameState(difficultyId: DifficultyId = 'standard'): GameState {
  const base = createMultiplayerGameState(
    [
      { id: 'solo_bear', name: 'Der Bär', team: 'bear', color: PLAYER_COLORS[0] },
      { id: 'solo_hare', name: 'Der Hase', team: 'hare', color: PLAYER_COLORS[1] },
    ],
    difficultyId,
    'solo'
  );
  return {
    ...base,
    log: [
      {
        id: uid('log'),
        round: 1,
        text: `Das Solo-Abenteuer beginnt! Finde alle 3 Mondkristalle und besiege die Schattenhexe vor Feld ${base.maxShadow}. Der Bär beginnt.`,
        tone: 'magic',
      },
    ],
  };
}

export function getSoloRank(totalStars: number): { title: string; subtitle: string } {
  if (totalStars >= 14) {
    return {
      title: 'Legendärer Hüter des Zauberwaldes',
      subtitle: 'Die Sterne des Zauberwaldes besingen euren Ruhm für alle Ewigkeit!',
    };
  }
  if (totalStars >= 10) {
    return {
      title: 'Hüter des Zauberwaldes',
      subtitle: 'Meisterhaft gespielt – Bär und Hase sind unaufhaltsam!',
    };
  }
  if (totalStars >= 6) {
    return {
      title: 'Kristallwächter des Waldes',
      subtitle: 'Starkes Abenteuer! Das Herz des Waldes strahlt wieder hell.',
    };
  }
  return {
    title: 'Mutiger Waldwanderer',
    subtitle: 'Der Wald ist gerettet! Schaffst du beim nächsten Mal noch mehr Sterne?',
  };
}

function findLogBetween(from: NodeId, to: NodeId): string | null {
  const found = LOG_BARRIERS.find(
    (l) => (l.from === from && l.to === to) || (l.from === to && l.to === from)
  );
  return found ? found.id : null;
}

export function computeMoveOptions(
  state: GameState,
  charId: CharacterId,
  maxSteps: number,
  allowStay = true
): MoveOption[] {
  const startNode = state.characters[charId].position;
  const finaleOpen = allCrystalsCollected(state);

  interface QueueItem {
    nodeId: NodeId;
    steps: number;
    path: NodeId[];
    usedShortcut: boolean;
    breaksLogs: string[];
  }

  const best = new Map<NodeId, MoveOption>();
  if (allowStay) {
    best.set(startNode, {
      nodeId: startNode,
      steps: 0,
      path: [startNode],
      usedShortcut: false,
      breaksLogs: [],
    });
  }

  const queue: QueueItem[] = [
    { nodeId: startNode, steps: 0, path: [startNode], usedShortcut: false, breaksLogs: [] },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.steps >= maxSteps) continue;

    const edges: Array<{ to: NodeId; cost: number; isShortcut: boolean }> = [];

    if (cur.nodeId === 'herz') {
      for (const ent of HERZ_ENTRANCES) {
        edges.push({ to: ent, cost: 1, isShortcut: false });
      }
    } else {
      const node = BOARD_NODES[cur.nodeId];
      if (node?.next) {
        edges.push({ to: node.next, cost: 1, isShortcut: false });
      }
      if (charId === 'hare') {
        for (const sc of HARE_SHORTCUTS) {
          if (sc.from === cur.nodeId) {
            edges.push({ to: sc.to, cost: sc.cost, isShortcut: true });
          }
        }
      }
      if (finaleOpen && HERZ_ENTRANCES.includes(cur.nodeId)) {
        edges.push({ to: 'herz', cost: 1, isShortcut: false });
      }
    }

    for (const edge of edges) {
      const nextSteps = cur.steps + edge.cost;
      if (nextSteps > maxSteps) continue;
      if (cur.path.includes(edge.to)) continue;

      const logId = findLogBetween(cur.nodeId, edge.to);
      let breaksLogs = cur.breaksLogs;
      if (logId && !state.brokenLogs.includes(logId) && !cur.breaksLogs.includes(logId)) {
        if (charId === 'hare') {
          continue;
        } else {
          breaksLogs = [...cur.breaksLogs, logId];
        }
      }

      const nextItem: QueueItem = {
        nodeId: edge.to,
        steps: nextSteps,
        path: [...cur.path, edge.to],
        usedShortcut: cur.usedShortcut || edge.isShortcut,
        breaksLogs,
      };

      const existing = best.get(edge.to);
      if (
        !existing ||
        nextSteps < existing.steps ||
        (nextSteps === existing.steps && breaksLogs.length > existing.breaksLogs.length)
      ) {
        best.set(edge.to, {
          nodeId: edge.to,
          steps: nextSteps,
          path: nextItem.path,
          usedShortcut: nextItem.usedShortcut,
          breaksLogs: nextItem.breaksLogs,
        });
      }

      if (edge.to !== 'herz') {
        queue.push(nextItem);
      }
    }
  }

  return Array.from(best.values());
}

export function drawEventCard(
  state: GameState
): { state: GameState; card: EventCard } {
  let deck = [...state.eventDeck];
  let discard = [...state.eventDiscard];
  if (deck.length === 0) {
    deck = shuffle(discard);
    discard = [];
  }
  const cardId = deck.shift()!;
  const card = EVENT_CARDS_BY_ID[cardId];
  discard.push(cardId);
  return {
    state: {
      ...state,
      eventDeck: deck,
      eventDiscard: discard,
    },
    card,
  };
}

export function createTest(params: {
  source: ActiveTest['source'];
  title: string;
  description: string;
  roller: CharacterId;
  rollerPlayerId: string;
  allowPlayerSwitch?: boolean;
  allowedKinds: TestKind[];
  difficulty: number;
  cardImage?: string;
  meta?: Record<string, string | number>;
  state: GameState;
}): ActiveTest {
  const ch = params.state.characters[params.roller];
  let defaultKind = params.allowedKinds[0];
  if (params.roller === 'bear' && params.allowedKinds.includes('kraft')) {
    defaultKind = 'kraft';
  } else if (params.roller === 'hare' && params.allowedKinds.includes('geschick')) {
    defaultKind = 'geschick';
  }
  return {
    id: uid('test'),
    source: params.source,
    title: params.title,
    description: params.description,
    roller: params.roller,
    rollerPlayerId: params.rollerPlayerId,
    allowPlayerSwitch: params.allowPlayerSwitch,
    allowedKinds: params.allowedKinds,
    chosenKind: defaultKind,
    difficulty: params.difficulty,
    rawRoll: null,
    bonus: getCharBonus(params.roller, defaultKind),
    resolved: false,
    success: null,
    canUseCharReroll: false,
    canUseFeather: ch.items.includes('zauberfeder'),
    cardImage: params.cardImage,
    meta: params.meta,
  };
}

export function canCharacterRerollTest(state: GameState, test: ActiveTest): boolean {
  const ch = state.characters[test.roller];
  if (ch.rerollUsedThisRound) return false;
  if (test.roller === 'bear' && test.chosenKind === 'kraft') return true;
  if (test.roller === 'hare' && test.chosenKind === 'geschick') return true;
  return false;
}

export function triggerDamage(
  state: GameState,
  charId: CharacterId,
  reason: string,
  nextPhase: TurnPhase
): GameState {
  const ch = state.characters[charId];
  if (ch.items.includes('schutzamulett')) {
    return {
      ...state,
      prompt: {
        type: 'damage_confirm',
        characterId: charId,
        reason,
      },
      afterPromptPhase: nextPhase,
    };
  }
  return applyHeartLossDirectly(state, charId, reason, nextPhase);
}

export function applyHeartLossDirectly(
  state: GameState,
  charId: CharacterId,
  reason: string,
  nextPhase: TurnPhase
): GameState {
  const ch = state.characters[charId];
  const newHearts = Math.max(0, ch.hearts - 1);
  let next: GameState = {
    ...state,
    prompt: null,
    characters: {
      ...state.characters,
      [charId]: {
        ...ch,
        hearts: newHearts,
      },
    },
  };
  next = addLog(next, `${ch.name} verliert 1 Lebensherz (${reason}).`, 'bad');

  const otherId: CharacterId = charId === 'bear' ? 'hare' : 'bear';
  if (newHearts === 0 && next.characters[otherId].hearts === 0) {
    next = {
      ...next,
      phase: 'game_over',
      outcome: 'defeat_hearts',
    };
    return addLog(
      next,
      'Beide Teams haben gleichzeitig alle Herzen verloren – die Schattenhexe triumphiert!',
      'witch'
    );
  }

  if (newHearts === 0) {
    const lostCoin = next.characters[charId].coins > 0 ? 1 : 0;
    next = {
      ...next,
      characters: {
        ...next.characters,
        [charId]: {
          ...next.characters[charId],
          position: 'zuhause',
          hearts: 2,
          coins: next.characters[charId].coins - lostCoin,
          skipNextTurn: true,
        },
      },
    };
    next = addLog(
      next,
      `${ch.name} hat 0 Herzen! Rückkehr nach Zuhause (2 Herzen wiederhergestellt, nächster Zug entfällt${lostCoin ? ', −1 Waldmünze' : ''}).`,
      'bad'
    );
  }

  return finishPromptOrAdvance(next, nextPhase);
}

export function triggerWitchAdvance(
  state: GameState,
  reason: 'round_end' | 'rabe',
  nextPhase: TurnPhase
): GameState {
  const hasLantern =
    state.characters.bear.items.includes('mondlaterne') ||
    state.characters.hare.items.includes('mondlaterne');
  if (hasLantern) {
    return {
      ...state,
      prompt: { type: 'witch_advance_confirm', reason },
      afterPromptPhase: nextPhase,
    };
  }
  return advanceWitchDirectly(state, reason, nextPhase);
}

export function advanceWitchDirectly(
  state: GameState,
  reason: 'round_end' | 'rabe',
  nextPhase: TurnPhase
): GameState {
  const newShadow = state.shadowPos + 1;
  let next: GameState = {
    ...state,
    shadowPos: newShadow,
    prompt: null,
  };
  next = addLog(
    next,
    reason === 'rabe'
      ? `Der Schattenrabe krächzt! Die Schattenhexe rückt auf Feld ${newShadow}/${next.maxShadow} vor.`
      : `Ende von Runde ${state.round}: Die Schattenhexe rückt auf Feld ${newShadow}/${next.maxShadow} vor!`,
    'witch'
  );

  if (newShadow >= next.maxShadow) {
    next = {
      ...next,
      phase: 'game_over',
      outcome: 'defeat_shadow',
    };
    return addLog(
      next,
      'Die Schattenhexe hat das Ende ihrer Leiste erreicht! Die Dunkelheit verschlingt den Zauberwald.',
      'witch'
    );
  }

  if (reason === 'round_end') {
    return startNextRound(next);
  }

  return finishPromptOrAdvance(next, nextPhase);
}

function pickNextPlayerForTeam(
  state: GameState,
  team: CharacterId
): { player: PlayerState; nextIndex: number } {
  const members = getTeamPlayers(state, team);
  if (members.length === 0) return { player: state.players[0], nextIndex: 0 };
  const idx = state.teamTurnIndex[team] % members.length;
  return {
    player: members[idx],
    nextIndex: (idx + 1) % members.length,
  };
}

export function startNextRound(state: GameState): GameState {
  const nextRound = state.round + 1;
  const bearNextIdx = (state.teamTurnIndex.bear + 1) % Math.max(1, getTeamPlayers(state, 'bear').length);
  const hareNextIdx = (state.teamTurnIndex.hare + 1) % Math.max(1, getTeamPlayers(state, 'hare').length);
  const bearMembers = getTeamPlayers(state, 'bear');
  const bearPlayer = bearMembers[bearNextIdx] || state.players[0];

  let next: GameState = {
    ...state,
    round: nextRound,
    activeCharacter: 'bear',
    activePlayerId: bearPlayer.id,
    teamTurnIndex: { bear: bearNextIdx, hare: hareNextIdx },
    phase: 'roll_move',
    moveRollRaw: null,
    moveRollTotal: null,
    moveOptions: [],
    bonusMoveLabel: null,
    actionTakenThisTurn: false,
    prompt: null,
    afterPromptPhase: null,
    characters: {
      bear: { ...state.characters.bear, rerollUsedThisRound: false },
      hare: { ...state.characters.hare, rerollUsedThisRound: false },
    },
  };
  next = addLog(next, `--- Runde ${nextRound} beginnt (${bearPlayer.name} · Der Bär) ---`, 'magic');
  return checkSkipAndPrepareTurn(next);
}

export function checkSkipAndPrepareTurn(state: GameState): GameState {
  if (state.outcome !== 'playing') return state;
  const charId = state.activeCharacter;
  const ch = state.characters[charId];
  if (ch.skipNextTurn) {
    let next: GameState = {
      ...state,
      characters: {
        ...state.characters,
        [charId]: { ...ch, skipNextTurn: false },
      },
    };
    next = addLog(
      next,
      `${ch.name} muss sich nach der Rückkehr nach Zuhause ausruhen und setzt diesen Zug aus.`,
      'bad'
    );
    return endCurrentCharacterTurn(next);
  }
  return {
    ...state,
    phase: 'roll_move',
    moveRollRaw: null,
    moveRollTotal: null,
    moveOptions: [],
    bonusMoveLabel: null,
    actionTakenThisTurn: false,
  };
}

export function endCurrentCharacterTurn(state: GameState): GameState {
  if (state.outcome !== 'playing') return state;
  if (state.activeCharacter === 'bear') {
    const picked = pickNextPlayerForTeam(state, 'hare');
    const next: GameState = {
      ...state,
      activeCharacter: 'hare',
      activePlayerId: picked.player.id,
      phase: 'roll_move',
      moveRollRaw: null,
      moveRollTotal: null,
      moveOptions: [],
      bonusMoveLabel: null,
      actionTakenThisTurn: false,
      prompt: null,
      afterPromptPhase: null,
    };
    return checkSkipAndPrepareTurn(
      addLog(next, `${picked.player.name} (Der Hase) ist am Zug.`, 'info')
    );
  }
  return triggerWitchAdvance(state, 'round_end', 'roll_move');
}

export function finishPromptOrAdvance(state: GameState, targetPhase: TurnPhase): GameState {
  if (state.outcome !== 'playing') return state;
  if (targetPhase === 'choose_action' && state.actionTakenThisTurn) {
    return endCurrentCharacterTurn(state);
  }
  return {
    ...state,
    phase: targetPhase,
    prompt: null,
    afterPromptPhase: null,
  };
}

export function rollMovement(state: GameState): GameState {
  const charId = state.activeCharacter;
  const ch = state.characters[charId];
  const activePlayer = getPlayer(state, state.activePlayerId);
  const raw = rollD6();
  let effective = raw;
  const notes: string[] = [];

  if (ch.fogDebuff) {
    effective = Math.min(effective, 3);
    notes.push('Dichter Nebel: max. 3');
  }
  if (ch.compassBonus) {
    effective += 3;
    notes.push('Goldener Kompass: +3');
  }

  let next: GameState = {
    ...state,
    moveRollRaw: raw,
    moveRollTotal: effective,
    phase: 'select_move',
    characters: {
      ...state.characters,
      [charId]: {
        ...ch,
        fogDebuff: false,
        compassBonus: false,
      },
    },
  };

  if (raw === 6) {
    next = updatePlayer(next, activePlayer.id, (p) => ({ ...p, rolledSix: true }));
  }

  next.moveOptions = computeMoveOptions(next, charId, effective, true);
  const noteStr = notes.length ? ` (${notes.join(', ')})` : '';
  return addLog(
    next,
    `${activePlayer.name} (${ch.name}) würfelt eine ${raw} für die Bewegung${noteStr} → bis zu ${effective} Felder.`,
    'info'
  );
}

export function rerollMovementWithFeather(state: GameState): GameState {
  const charId = state.activeCharacter;
  const ch = state.characters[charId];
  const activePlayer = getPlayer(state, state.activePlayerId);
  if (!ch.items.includes('zauberfeder') || state.phase !== 'select_move') return state;
  const raw = rollD6();
  const nextItems = ch.items.filter((it) => it !== 'zauberfeder');
  let next: GameState = {
    ...state,
    moveRollRaw: raw,
    moveRollTotal: raw,
    characters: {
      ...state.characters,
      [charId]: {
        ...ch,
        items: nextItems,
      },
    },
  };
  if (raw === 6) {
    next = updatePlayer(next, activePlayer.id, (p) => ({ ...p, rolledSix: true }));
  }
  next.moveOptions = computeMoveOptions(next, charId, raw, true);
  return addLog(
    next,
    `${activePlayer.name} (${ch.name}) setzt die Zauberfeder ein und würfelt neu: ${raw}!`,
    'magic'
  );
}

export function executeMove(state: GameState, targetNodeId: NodeId): GameState {
  const option = state.moveOptions.find((m) => m.nodeId === targetNodeId);
  if (!option) return state;

  const charId = state.activeCharacter;
  const ch = state.characters[charId];
  const activePlayer = getPlayer(state, state.activePlayerId);
  const stayedPut = option.steps === 0;
  const isBonusMove = state.phase === 'bonus_move';
  const nextPhaseAfterField: TurnPhase = isBonusMove
    ? state.afterPromptPhase || 'choose_action'
    : 'choose_action';

  const newBroken = Array.from(new Set([...state.brokenLogs, ...option.breaksLogs]));
  const destNode = BOARD_NODES[targetNodeId];

  // Credit visited region to all members of the active team
  const updatedPlayers = state.players.map((p) => {
    if (p.team !== charId) return p;
    if (p.regionsVisited.includes(destNode.region)) return p;
    return { ...p, regionsVisited: [...p.regionsVisited, destNode.region] };
  });

  let next: GameState = {
    ...state,
    brokenLogs: newBroken,
    moveOptions: [],
    bonusMoveLabel: null,
    players: updatedPlayers,
    characters: {
      ...state.characters,
      [charId]: {
        ...ch,
        position: targetNodeId,
      },
    },
  };

  if (option.breaksLogs.length > 0) {
    next = addLog(
      next,
      `${ch.name} hebt ${option.breaksLogs.length === 1 ? 'einen Baumstamm' : `${option.breaksLogs.length} Baumstämme`} aus dem Weg – der Pfad ist nun frei!`,
      'good'
    );
  }

  if (stayedPut) {
    next = addLog(
      next,
      `${activePlayer.name} (${ch.name}) bleibt auf ${destNode.label} stehen (Zielfeld wird nicht erneut ausgelöst).`,
      'info'
    );
    return finishPromptOrAdvance(next, nextPhaseAfterField);
  }

  next = addLog(
    next,
    `${activePlayer.name} (${ch.name}) zieht ${option.steps} ${option.steps === 1 ? 'Feld' : 'Felder'}${option.usedShortcut ? ' über eine Abkürzung' : ''} auf ${destNode.label}.`,
    'info'
  );

  return resolveDestinationField(next, charId, targetNodeId, nextPhaseAfterField);
}

export function resolveDestinationField(
  state: GameState,
  charId: CharacterId,
  nodeId: NodeId,
  nextPhase: TurnPhase
): GameState {
  const node = BOARD_NODES[nodeId];
  const ch = state.characters[charId];
  const activePlayer = getPlayer(state, state.activePlayerId);

  switch (node.type) {
    case 'zuhause':
    case 'stein':
      return finishPromptOrAdvance(state, nextPhase);

    case 'schatzkiste': {
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, coins: ch.coins + 1 },
        },
      };
      next = addLog(next, `Schatzkiste! ${ch.name} findet 1 Waldmünze.`, 'good');
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'herzfeld': {
      const healed = ch.hearts < ch.maxHearts;
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, hearts: Math.min(ch.maxHearts, ch.hearts + 1) },
        },
      };
      next = addLog(
        next,
        healed
          ? `Herzfeld! ${ch.name} stellt 1 Lebensherz wieder her.`
          : `Herzfeld! ${ch.name} hat bereits volle Herzen (3/3).`,
        'good'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'zaubertrank':
      return {
        ...state,
        phase: 'resolve_field',
        prompt: { type: 'zaubertrank', characterId: charId, playerId: activePlayer.id },
        afterPromptPhase: nextPhase,
      };

    case 'schattengefahr': {
      const test = createTest({
        source: 'schattengefahr',
        title: 'Schattengefahr!',
        description:
          'Bestehe einen Kraft- oder Geschicklichkeitstest gegen 6. Bei Misserfolg verliert eure Figur 1 Lebensherz.',
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowedKinds: ['kraft', 'geschick'],
        difficulty: 6,
        state,
      });
      return {
        ...state,
        phase: 'resolve_field',
        prompt: { type: 'test', test },
        afterPromptPhase: nextPhase,
      };
    }

    case 'kristall': {
      const fieldKey = nodeId as '12' | '19' | '33';
      if (!state.crystalsOnBoard[fieldKey]) {
        const next = addLog(
          state,
          `Der Mondkristall auf Feld ${fieldKey} wurde bereits geborgen.`,
          'info'
        );
        return finishPromptOrAdvance(next, nextPhase);
      }
      const test = createTest({
        source: 'kristall',
        title: `Mondkristall auf Feld ${fieldKey}!`,
        description: `Bestehe eine Prüfung gegen 6, um den Mondkristall ins Herz des Waldes zu bringen (+2 persönliche Sterne für ${activePlayer.name})!`,
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowedKinds: ['kraft', 'geschick'],
        difficulty: 6,
        meta: { fieldKey },
        state,
      });
      return {
        ...state,
        phase: 'resolve_field',
        prompt: { type: 'test', test },
        afterPromptPhase: nextPhase,
      };
    }

    case 'ereignis': {
      const drawn = drawEventCard(state);
      const next = addLog(
        drawn.state,
        `${activePlayer.name} (${ch.name}) zieht die Ereigniskarte „${drawn.card.title}“.`,
        'magic'
      );
      return {
        ...next,
        phase: 'resolve_field',
        prompt: { type: 'event_reveal', card: drawn.card, fromAction: false },
        afterPromptPhase: nextPhase,
      };
    }

    case 'herz_des_waldes': {
      const next = addLog(
        state,
        `${ch.name} betritt das Herz des Waldes! Wählt eine Final-Prüfung als Aktion.`,
        'magic'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }
  }
}

export function startEventCardResolution(
  state: GameState,
  card: EventCard,
  fromExploreAction = false
): GameState {
  const charId = state.activeCharacter;
  const ch = state.characters[charId];
  const activePlayer = getPlayer(state, state.activePlayerId);
  const nextPhase = state.afterPromptPhase || 'choose_action';
  const allowTakeover =
    state.playMode !== 'solo' &&
    state.players.length > 1 &&
    (fromExploreAction || card.category === 'riddle' || card.category === 'creature');

  switch (card.id) {
    case 'ev_02': {
      const healed = ch.hearts < ch.maxHearts;
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, hearts: Math.min(ch.maxHearts, ch.hearts + 1) },
        },
      };
      next = addLog(
        next,
        healed
          ? `Das Licht der Feen heilt ${ch.name} (+1 Herz).`
          : `Das Licht der Feen leuchtet – ${ch.name} hat bereits 3/3 Herzen.`,
        'good'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_03': {
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, coins: ch.coins + 2 },
        },
      };
      next = addLog(next, `Die versteckten Truhen schenken ${ch.name} 2 Waldmünzen!`, 'good');
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_04': {
      let next = updatePlayer(state, activePlayer.id, (p) => ({ ...p, stars: p.stars + 1 }));
      next = addLog(next, `Der Feenstaub verleiht ${activePlayer.name} 1 Stern!`, 'good');
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_05': {
      const options = computeMoveOptions(state, charId, 3, true);
      const next = addLog(
        state,
        `Der Geheime Pfad! ${ch.name} darf sofort bis zu 3 Felder weiterziehen.`,
        'magic'
      );
      return {
        ...next,
        phase: 'bonus_move',
        moveOptions: options,
        bonusMoveLabel: 'Der Geheime Pfad: Ziehe bis zu 3 Felder weiter',
        prompt: null,
      };
    }

    case 'ev_06': {
      const newShadow = Math.max(0, state.shadowPos - 1);
      const next = addLog(
        { ...state, shadowPos: newShadow },
        `Der Lichtblick! Die Schattenhexe weicht auf Feld ${newShadow} zurück.`,
        'good'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_07': {
      const intact = LOG_BARRIERS.filter((l) => !state.brokenLogs.includes(l.id));
      if (intact.length === 0) {
        const next = addLog(
          state,
          'Die Waldfreunde kommen vorbei – alle Baumstämme sind bereits aus dem Weg!',
          'info'
        );
        return finishPromptOrAdvance(next, nextPhase);
      }
      return { ...state, prompt: { type: 'event_beaver', card } };
    }

    case 'ev_08':
      return { ...state, prompt: { type: 'event_dornenfalle', card, victim: charId } };

    case 'ev_09': {
      const test = createTest({
        source: 'schattenpruefung',
        title: card.title,
        description: card.text,
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowedKinds: ['kraft', 'geschick'],
        difficulty: 6,
        cardImage: card.image,
        state,
      });
      return { ...state, prompt: { type: 'test', test } };
    }

    case 'ev_10': {
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, fogDebuff: true },
        },
      };
      next = addLog(
        next,
        `Dichter Nebel umgibt ${ch.name} – beim nächsten Zug zählt der Würfelwurf höchstens 3.`,
        'bad'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_11': {
      if (ch.coins > 0) {
        let next: GameState = {
          ...state,
          characters: {
            ...state.characters,
            [charId]: { ...ch, coins: ch.coins - 1 },
          },
        };
        next = addLog(next, `Der Waldkobold stiehlt ${ch.name} 1 Waldmünze!`, 'bad');
        return finishPromptOrAdvance(next, nextPhase);
      }
      const otherId: CharacterId = charId === 'bear' ? 'hare' : 'bear';
      if (state.characters[otherId].coins > 0) {
        let next: GameState = {
          ...state,
          characters: {
            ...state.characters,
            [otherId]: {
              ...state.characters[otherId],
              coins: state.characters[otherId].coins - 1,
            },
          },
        };
        next = addLog(
          next,
          `Der Waldkobold fordert Tribut! ${state.characters[otherId].name} gibt 1 Waldmünze ab.`,
          'bad'
        );
        return finishPromptOrAdvance(next, nextPhase);
      }
      return triggerDamage(state, charId, 'Der Waldkobold (keine Waldmünzen)', nextPhase);
    }

    case 'ev_12': {
      let pos = ch.position;
      if (pos !== 'zuhause' && pos !== 'herz') {
        for (let i = 0; i < 2; i++) {
          const prev = BOARD_NODES[pos]?.prev;
          if (prev) pos = prev;
        }
      }
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, position: pos },
        },
      };
      next = addLog(
        next,
        `Der Sturm weht ${ch.name} 2 Felder zurück auf ${BOARD_NODES[pos].label} (kein Feldeffekt).`,
        'bad'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_13':
      return triggerWitchAdvance(state, 'rabe', nextPhase);

    case 'ev_14':
    case 'ev_15':
    case 'ev_16':
    case 'ev_17':
    case 'ev_18':
    case 'ev_19':
      return {
        ...state,
        prompt: {
          type: 'event_riddle',
          card,
          responderPlayerId: activePlayer.id,
          allowTakeover,
        },
      };

    case 'ev_20':
      return {
        ...state,
        prompt: {
          type: 'event_fox',
          card,
          responderPlayerId: activePlayer.id,
          allowTakeover,
        },
      };

    case 'ev_21':
      return {
        ...state,
        prompt: {
          type: 'event_owl',
          card,
          responderPlayerId: activePlayer.id,
          allowTakeover,
        },
      };

    case 'ev_22': {
      const test = createTest({
        source: 'waldtroll',
        title: card.title,
        description: card.text,
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowPlayerSwitch: allowTakeover,
        allowedKinds: ['kraft', 'geschick'],
        difficulty: 6,
        cardImage: card.image,
        state,
      });
      return { ...state, prompt: { type: 'test', test } };
    }

    case 'ev_23':
      return {
        ...state,
        prompt: {
          type: 'event_fairy',
          card,
          responderPlayerId: activePlayer.id,
          allowTakeover,
        },
      };

    case 'ev_24':
      return { ...state, prompt: { type: 'event_dwarf', card } };

    case 'ev_25': {
      const test = createTest({
        source: 'traumdrache',
        title: card.title,
        description: card.text,
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowPlayerSwitch: allowTakeover,
        allowedKinds: ['plain'],
        difficulty: 4,
        cardImage: card.image,
        state,
      });
      return { ...state, prompt: { type: 'test', test } };
    }

    case 'ev_26': {
      const lost = activePlayer.stars > 0 ? 1 : 0;
      let next = updatePlayer(state, activePlayer.id, (p) => ({
        ...p,
        stars: Math.max(0, p.stars - 1),
      }));
      next = addLog(
        next,
        lost
          ? `Giftpilz! ${activePlayer.name} verliert 1 Stern.`
          : `Giftpilz! ${activePlayer.name} hat 0 Sterne und verliert nichts.`,
        'bad'
      );
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'ev_27':
      return { ...state, prompt: { type: 'event_fish', card } };

    case 'ev_28':
      return { ...state, prompt: { type: 'event_toad', card } };

    case 'ev_29': {
      if (state.shopAvailable.length === 0) {
        const next = addLog(
          state,
          'Der Einkäufer – leider ist der Waldhändler bereits komplett ausverkauft!',
          'info'
        );
        return finishPromptOrAdvance(next, nextPhase);
      }
      return { ...state, prompt: { type: 'event_shopper', card } };
    }

    case 'ev_30': {
      const test = createTest({
        source: 'event_hase',
        title: card.title,
        description: card.text,
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowPlayerSwitch: allowTakeover,
        allowedKinds: ['geschick'],
        difficulty: 5,
        cardImage: card.image,
        state,
      });
      return { ...state, prompt: { type: 'test', test } };
    }

    case 'ev_31': {
      const test = createTest({
        source: 'event_baer',
        title: card.title,
        description: card.text,
        roller: charId,
        rollerPlayerId: activePlayer.id,
        allowPlayerSwitch: allowTakeover,
        allowedKinds: ['kraft'],
        difficulty: 5,
        cardImage: card.image,
        state,
      });
      return { ...state, prompt: { type: 'test', test } };
    }

    default:
      return finishPromptOrAdvance(state, nextPhase);
  }
}

export function rollActiveTest(state: GameState, isReroll?: 'char' | 'feather'): GameState {
  if (state.prompt?.type !== 'test') return state;
  const test = state.prompt.test;
  const rollerChar = state.characters[test.roller];
  const rollerPlayer = getPlayer(state, test.rollerPlayerId);
  const raw = rollD6();
  const bonus = getCharBonus(test.roller, test.chosenKind);
  const total = raw + bonus;
  const success = total >= test.difficulty;

  let updatedChar: CharacterState = { ...rollerChar };
  if (isReroll === 'char') {
    updatedChar = { ...updatedChar, rerollUsedThisRound: true };
  } else if (isReroll === 'feather') {
    updatedChar = {
      ...updatedChar,
      items: updatedChar.items.filter((it) => it !== 'zauberfeder'),
    };
  }

  let next: GameState = {
    ...state,
    characters: {
      ...state.characters,
      [test.roller]: updatedChar,
    },
  };

  if (raw === 6) {
    next = updatePlayer(next, rollerPlayer.id, (p) => ({ ...p, rolledSix: true }));
  }

  const canCharReroll = !success && canCharacterRerollTest(next, test);
  const canFeather = !success && updatedChar.items.includes('zauberfeder');

  next = {
    ...next,
    prompt: {
      type: 'test',
      test: {
        ...test,
        rawRoll: raw,
        bonus,
        resolved: true,
        success,
        canUseCharReroll: canCharReroll,
        canUseFeather: canFeather,
      },
    },
  };

  const rerollLabel =
    isReroll === 'char'
      ? ' (Fähigkeit-Wiederholung)'
      : isReroll === 'feather'
        ? ' (Zauberfeder)'
        : '';
  return addLog(
    next,
    `${rollerPlayer.name} (${rollerChar.name}) würfelt für „${test.title}“${rerollLabel}: ${raw}${bonus ? ` + ${bonus}` : ''} = ${total} gegen ${test.difficulty} → ${success ? 'Bestanden!' : 'Fehlgeschlagen!'}`,
    success ? 'good' : 'bad'
  );
}

export function confirmActiveTest(state: GameState): GameState {
  if (state.prompt?.type !== 'test' || !state.prompt.test.resolved) return state;
  const test = state.prompt.test;
  const nextPhase = state.afterPromptPhase || 'choose_action';
  const rollerId = test.roller;
  const rollerPlayer = getPlayer(state, test.rollerPlayerId);
  const success = Boolean(test.success);

  let next = state;
  if (success) {
    const isDangerTest = [
      'schattengefahr',
      'schattenpruefung',
      'dornenfalle_bear',
      'waldtroll',
      'event_hase',
      'event_baer',
      'finale_wurzeln',
      'finale_zauber',
    ].includes(test.source);
    next = updatePlayer(next, rollerPlayer.id, (p) => ({
      ...p,
      testsPassed: p.testsPassed + 1,
      dangerTestsPassed: p.dangerTestsPassed + (isDangerTest ? 1 : 0),
    }));
  }

  switch (test.source) {
    case 'suchen': {
      if (success) {
        next = {
          ...next,
          characters: {
            ...next.characters,
            [rollerId]: {
              ...next.characters[rollerId],
              coins: next.characters[rollerId].coins + 1,
            },
          },
        };
        next = addLog(
          next,
          `Suchen erfolgreich! ${rollerPlayer.name} findet 1 Waldmünze für ${next.characters[rollerId].name}.`,
          'good'
        );
      } else {
        next = addLog(next, `${rollerPlayer.name} findet beim Suchen leider nichts.`, 'info');
      }
      return endCurrentCharacterTurn(next);
    }

    case 'schattengefahr':
    case 'schattenpruefung': {
      if (success) return finishPromptOrAdvance(next, nextPhase);
      return triggerDamage(next, rollerId, test.title, nextPhase);
    }

    case 'dornenfalle_bear': {
      const victimId = (test.meta?.victim as CharacterId) || state.activeCharacter;
      if (success) {
        next = addLog(next, 'Der Bär fängt die Dornenfalle mutig ab! Kein Herz verloren.', 'good');
        return finishPromptOrAdvance(next, nextPhase);
      }
      return triggerDamage(next, victimId, 'Die Dornenfalle', nextPhase);
    }

    case 'kristall': {
      const fieldKey = test.meta?.fieldKey as '12' | '19' | '33';
      if (success) {
        next = {
          ...next,
          crystalsOnBoard: { ...next.crystalsOnBoard, [fieldKey]: false },
          crystalsCollectedOrder: [
            ...next.crystalsCollectedOrder,
            { field: fieldKey, by: rollerId, playerId: rollerPlayer.id },
          ],
        };
        next = updatePlayer(next, rollerPlayer.id, (p) => ({
          ...p,
          stars: p.stars + 2,
          crystalsCollected: p.crystalsCollected + 1,
        }));
        next = addLog(
          next,
          `Mondkristall auf Feld ${fieldKey} geborgen! +2 persönliche Sterne für ${rollerPlayer.name}.`,
          'magic'
        );
        if (allCrystalsCollected(next)) {
          next = addLog(
            next,
            'ALLE 3 MONDKRISTALLE SIND VEREINT! Das Herz des Waldes steht offen – auf zum Finale!',
            'magic'
          );
        }
      } else {
        next = addLog(
          next,
          `Der Mondkristall auf Feld ${fieldKey} bleibt noch liegen und kann später erneut geborgen werden.`,
          'info'
        );
      }
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'waldtroll':
    case 'traumdrache': {
      if (success) {
        next = updatePlayer(next, rollerPlayer.id, (p) => ({ ...p, stars: p.stars + 1 }));
        next = addLog(next, `${rollerPlayer.name} erhält 1 Stern von „${test.title}“!`, 'good');
      }
      return finishPromptOrAdvance(next, nextPhase);
    }

    case 'event_hase':
    case 'event_baer': {
      if (success) {
        const card = EVENT_CARDS_BY_ID[test.source === 'event_hase' ? 'ev_30' : 'ev_31'];
        return {
          ...next,
          prompt: {
            type: 'event_reward_choice',
            card,
            characterId: rollerId,
            playerId: rollerPlayer.id,
          },
        };
      }
      return triggerDamage(next, rollerId, test.title, nextPhase);
    }

    case 'finale_wurzeln':
    case 'finale_zauber':
    case 'finale_kristalle': {
      if (success) {
        const trialKey =
          test.source === 'finale_wurzeln'
            ? 'wurzeln'
            : test.source === 'finale_zauber'
              ? 'zauber'
              : 'kristalle';
        next = {
          ...next,
          finale: {
            ...next.finale,
            [trialKey]: rollerId,
          },
        };
        next = addLog(
          next,
          `Final-Prüfung „${test.title}“ von ${rollerPlayer.name} (${next.characters[rollerId].name}) BESTANDEN!`,
          'magic'
        );
        if (next.finale.wurzeln && next.finale.zauber && next.finale.kristalle) {
          next = {
            ...next,
            phase: 'game_over',
            outcome: 'victory',
            prompt: null,
          };
          return addLog(
            next,
            'SIEG! Alle drei Prüfungen im Herz des Waldes sind bestanden – die Schattenhexe ist besiegt!',
            'magic'
          );
        }
        return endCurrentCharacterTurn(next);
      } else {
        return triggerDamage(next, rollerId, `Final-Prüfung: ${test.title}`, 'choose_action');
      }
    }
  }
}

export function canAttemptFinaleTrial(
  state: GameState,
  charId: CharacterId,
  trial: 'wurzeln' | 'zauber' | 'kristalle'
): { allowed: boolean; reason?: string } {
  if (state.finale[trial] !== null) {
    return { allowed: false, reason: 'Bereits bestanden!' };
  }
  const completed = Object.values(state.finale).filter(Boolean) as CharacterId[];
  if (completed.length === 2 && completed.every((c) => c === charId)) {
    const otherName = charId === 'bear' ? 'Der Hase' : 'Der Bär';
    return {
      allowed: false,
      reason: `Regel: Jede Figur muss mind. 1 Prüfung bestehen – ${otherName} muss die letzte Prüfung ablegen!`,
    };
  }
  if (trial === 'kristalle') {
    const totalCoins = state.characters.bear.coins + state.characters.hare.coins;
    if (totalCoins < 3) {
      return {
        allowed: false,
        reason: `Benötigt gemeinsam 3 Waldmünzen (aktuell ${totalCoins}).`,
      };
    }
  }
  return { allowed: true };
}

export function spendSharedCoins(state: GameState, amount: number, primary: CharacterId): GameState {
  const secondary: CharacterId = primary === 'bear' ? 'hare' : 'bear';
  let rem = amount;
  let c1 = state.characters[primary].coins;
  let c2 = state.characters[secondary].coins;
  const take1 = Math.min(c1, rem);
  c1 -= take1;
  rem -= take1;
  const take2 = Math.min(c2, rem);
  c2 -= take2;
  return {
    ...state,
    characters: {
      ...state.characters,
      [primary]: { ...state.characters[primary], coins: c1 },
      [secondary]: { ...state.characters[secondary], coins: c2 },
    },
  };
}

export function useItemAnytime(state: GameState, charId: CharacterId, itemId: ItemId): GameState {
  const ch = state.characters[charId];
  if (!ch.items.includes(itemId)) return state;

  const removeItem = (items: ItemId[]) => items.filter((i) => i !== itemId);

  if (itemId === 'heiltrank') {
    if (ch.hearts >= ch.maxHearts) return state;
    const next: GameState = {
      ...state,
      characters: {
        ...state.characters,
        [charId]: {
          ...ch,
          hearts: Math.min(ch.maxHearts, ch.hearts + 1),
          items: removeItem(ch.items),
        },
      },
    };
    return addLog(next, `${ch.name} trinkt den Heiltrank (+1 Lebensherz).`, 'good');
  }

  if (itemId === 'kompass') {
    if (ch.compassBonus) return state;
    const next: GameState = {
      ...state,
      characters: {
        ...state.characters,
        [charId]: {
          ...ch,
          compassBonus: true,
          items: removeItem(ch.items),
        },
      },
    };
    return addLog(
      next,
      `${ch.name} aktiviert den Goldenen Kompass! Beim nächsten Zug +3 Felder Bewegung.`,
      'magic'
    );
  }

  if (itemId === 'zauberpilz') {
    if (charId !== state.activeCharacter) return state;
    if (state.phase !== 'choose_action' && state.phase !== 'roll_move') return state;
    const nextBase: GameState = {
      ...state,
      characters: {
        ...state.characters,
        [charId]: {
          ...ch,
          items: removeItem(ch.items),
        },
      },
    };
    const options = computeMoveOptions(nextBase, charId, 2, false);
    const exact2 = options.filter((o) => o.steps === 2);
    const chosenOpts = exact2.length > 0 ? exact2 : options;
    const next = addLog(
      nextBase,
      `${ch.name} nutzt den Zauberpilz und springt sofort 2 Felder vor!`,
      'magic'
    );
    return {
      ...next,
      phase: 'bonus_move',
      afterPromptPhase: state.phase,
      moveOptions: chosenOpts,
      bonusMoveLabel: 'Zauberpilz: Wähle dein Zielfeld (2 Felder vor)',
    };
  }

  return state;
}

export function buyShopItem(
  state: GameState,
  buyer: CharacterId,
  buyerPlayerId: string,
  itemId: ItemId,
  freeMode: boolean
): GameState {
  if (!state.shopAvailable.includes(itemId)) return state;
  const item = ITEM_CARDS[itemId];
  const ch = state.characters[buyer];
  const buyerPlayer = getPlayer(state, buyerPlayerId);
  if (!freeMode && ch.coins < item.cost) return state;

  let next: GameState = {
    ...state,
    shopAvailable: state.shopAvailable.filter((i) => i !== itemId),
    characters: {
      ...state.characters,
      [buyer]: {
        ...ch,
        coins: freeMode ? ch.coins : ch.coins - item.cost,
        items: [...ch.items, itemId],
      },
    },
    prompt: null,
  };

  if (!freeMode) {
    next = updatePlayer(next, buyerPlayerId, (p) => ({
      ...p,
      itemsBought: p.itemsBought + 1,
      coinsSpentOnHelpOrItems: p.coinsSpentOnHelpOrItems + item.cost,
    }));
  }

  next = addLog(
    next,
    freeMode
      ? `${buyerPlayer.name} (${ch.name}) erhält „${item.name}“ gratis vom Waldhändler!`
      : `${buyerPlayer.name} (${ch.name}) kauft „${item.name}“ für ${item.cost} Waldmünzen beim Waldhändler.`,
    'good'
  );

  if (freeMode) {
    return finishPromptOrAdvance(next, state.afterPromptPhase || 'choose_action');
  }
  return endCurrentCharacterTurn(next);
}

/** Check whether a local online player is allowed to interact with the current state */
export function canLocalPlayerAct(state: GameState, localPlayerId: string | null): boolean {
  if (state.playMode !== 'online' || !localPlayerId) return true;
  if (state.outcome !== 'playing') return false;
  const localPlayer = state.players.find((p) => p.id === localPlayerId);
  if (!localPlayer) return false;

  const p = state.prompt;
  if (p) {
    if (p.type === 'damage_confirm') return localPlayer.team === p.characterId;
    if (p.type === 'witch_advance_confirm') {
      return state.characters[localPlayer.team].items.includes('mondlaterne');
    }
    if (p.type === 'event_dornenfalle') {
      return localPlayer.team === p.victim || localPlayer.team === 'bear';
    }
    if (p.type === 'event_riddle' || p.type === 'event_fox' || p.type === 'event_owl' || p.type === 'event_fairy') {
      return p.responderPlayerId === localPlayerId || p.allowTakeover;
    }
    if (p.type === 'test') {
      return (
        p.test.rollerPlayerId === localPlayerId ||
        localPlayer.team === p.test.roller ||
        Boolean(p.test.allowPlayerSwitch)
      );
    }
  }

  return localPlayer.team === state.activeCharacter;
}
