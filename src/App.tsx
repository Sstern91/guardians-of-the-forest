import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Gem,
  Home,
  RotateCcw,
  ShoppingBag,
  Skull,
  Star,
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
import { LOG_BARRIERS } from './game/boardData';
import { evaluateSecretGoal, ITEM_CARDS, ITEM_ORDER, SECRET_GOALS_BY_ID } from './game/cardsData';
import {
  addLog,
  advanceWitchDirectly,
  allCrystalsCollected,
  applyHeartLossDirectly,
  buyShopItem,
  confirmActiveTest,
  createInitialGameState,
  createTest,
  drawEventCard,
  endCurrentCharacterTurn,
  executeMove,
  finishPromptOrAdvance,
  getCharBonus,
  rerollMovementWithFeather,
  rollActiveTest,
  rollMovement,
  spendSharedCoins,
  startEventCardResolution,
  startNextRound,
  triggerDamage,
  useItemAnytime,
} from './game/engine';
import { CharacterId, DifficultyId, GameState, ItemId, NodeId, TestKind } from './game/types';

const SAVE_KEY = 'guardians_of_the_forest_solo_save_v1';
const HIGHSCORE_KEY = 'guardians_of_the_forest_solo_highscore_v1';

export default function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [showTutorial, setShowTutorial] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('mode') === 'tutorial';
    } catch {
      return false;
    }
  });
  const [hasSavedGame, setHasSavedGame] = useState<boolean>(false);
  const [highScore, setHighScore] = useState<number>(0);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showShopPreview, setShowShopPreview] = useState<boolean>(false);
  const [inspectedCard, setInspectedCard] = useState<{
    image: string;
    title: string;
    desc: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      setHasSavedGame(Boolean(saved));
      const hs = Number(localStorage.getItem(HIGHSCORE_KEY) || '0');
      if (!Number.isNaN(hs)) setHighScore(hs);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      if (state.outcome === 'playing') {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        setHasSavedGame(true);
      } else {
        localStorage.removeItem(SAVE_KEY);
        setHasSavedGame(false);
        if (state.outcome === 'victory') {
          const collected = state.characters.bear.stars + state.characters.hare.stars;
          const bOk = evaluateSecretGoal(state, 'bear').fulfilled ? 3 : 0;
          const hOk = evaluateSecretGoal(state, 'hare').fulfilled ? 3 : 0;
          const total = collected + bOk + hOk;
          if (total > highScore) {
            setHighScore(total);
            localStorage.setItem(HIGHSCORE_KEY, String(total));
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [state, highScore]);

  const handleStartNew = (difficulty: DifficultyId) => {
    setState(createInitialGameState(difficulty));
  };

  const handleResume = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        setState(JSON.parse(raw) as GameState);
      }
    } catch {
      setState(createInitialGameState('standard'));
    }
  };

  const updateState = (fn: (s: GameState) => GameState) => {
    setState((prev) => (prev ? fn(prev) : prev));
  };

  // ===== TURN & ACTION HANDLERS =====
  const handleRollMove = () => updateState(rollMovement);
  const handleRerollMoveFeather = () => updateState(rerollMovementWithFeather);
  const handleSelectMove = (nodeId: NodeId) => updateState((s) => executeMove(s, nodeId));

  const handleActionSearch = () =>
    updateState((s) => {
      const test = createTest({
        source: 'suchen',
        title: 'Aktion: Suchen',
        description: 'Würfle eine 4, 5 oder 6, um 1 Waldmünze zu finden!',
        roller: s.activeCharacter,
        allowedKinds: ['plain'],
        difficulty: 4,
        state: s,
      });
      return {
        ...s,
        actionTakenThisTurn: true,
        prompt: { type: 'test', test },
        afterPromptPhase: 'choose_action',
      };
    });

  const handleActionRest = () =>
    updateState((s) => {
      const ch = s.characters[s.activeCharacter];
      if (ch.hearts >= ch.maxHearts) return s;
      const next: GameState = {
        ...s,
        actionTakenThisTurn: true,
        characters: {
          ...s.characters,
          [s.activeCharacter]: { ...ch, hearts: Math.min(ch.maxHearts, ch.hearts + 1) },
        },
      };
      return endCurrentCharacterTurn(
        addLog(next, `${ch.name} ruht sich aus und stellt 1 Lebensherz wieder her.`, 'good')
      );
    });

  const handleActionTrade = () =>
    updateState((s) => ({
      ...s,
      prompt: { type: 'shop', freeMode: false, buyer: s.activeCharacter },
    }));

  const handleActionHelp = () =>
    updateState((s) => ({
      ...s,
      prompt: { type: 'help_modal', helper: s.activeCharacter },
    }));

  const handleActionExplore = () =>
    updateState((s) => {
      const drawn = drawEventCard(s);
      const ch = drawn.state.characters[s.activeCharacter];
      const logged = addLog(
        drawn.state,
        `${ch.name} erkundet den Wald und zieht „${drawn.card.title}“.`,
        'magic'
      );
      return {
        ...logged,
        actionTakenThisTurn: true,
        prompt: { type: 'event_reveal', card: drawn.card, fromAction: true },
        afterPromptPhase: 'choose_action',
      };
    });

  const handleActionFinale = () =>
    updateState((s) => ({
      ...s,
      prompt: { type: 'finale_modal', characterId: s.activeCharacter },
    }));

  const handleEndTurn = () =>
    updateState((s) => {
      const ch = s.characters[s.activeCharacter];
      return endCurrentCharacterTurn(addLog(s, `${ch.name} beendet den Zug.`, 'info'));
    });

  const handleUseItem = (charId: CharacterId, itemId: ItemId) =>
    updateState((s) => useItemAnytime(s, charId, itemId));

  // ===== PROMPT HANDLERS =====
  const handleZaubertrankChoice = (choice: 'star' | 'shadow') =>
    updateState((s) => {
      if (s.prompt?.type !== 'zaubertrank') return s;
      const charId = s.prompt.characterId;
      const ch = s.characters[charId];
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (choice === 'star') {
        const next: GameState = {
          ...s,
          characters: { ...s.characters, [charId]: { ...ch, stars: ch.stars + 1 } },
        };
        return finishPromptOrAdvance(
          addLog(next, `Zaubertrank! ${ch.name} erhält 1 Stern.`, 'good'),
          nextPhase
        );
      } else {
        const newShadow = Math.max(0, s.shadowPos - 1);
        return finishPromptOrAdvance(
          addLog(
            { ...s, shadowPos: newShadow },
            `Zaubertrank! Die Schattenhexe weicht auf Feld ${newShadow} zurück.`,
            'good'
          ),
          nextPhase
        );
      }
    });

  const handleSelectTestKind = (kind: TestKind) =>
    updateState((s) => {
      if (s.prompt?.type !== 'test') return s;
      return {
        ...s,
        prompt: {
          type: 'test',
          test: {
            ...s.prompt.test,
            chosenKind: kind,
            bonus: getCharBonus(s.prompt.test.roller, kind),
          },
        },
      };
    });

  const handleRollTest = (reroll?: 'char' | 'feather') =>
    updateState((s) => rollActiveTest(s, reroll));

  const handleConfirmTest = () => updateState(confirmActiveTest);

  const handleResolveEventCard = () =>
    updateState((s) => {
      if (s.prompt?.type !== 'event_reveal') return s;
      return startEventCardResolution(s, s.prompt.card);
    });

  const handleBeaverRemoveLog = (logId: string) =>
    updateState((s) => {
      const logObj = LOG_BARRIERS.find((l) => l.id === logId);
      const next: GameState = {
        ...s,
        brokenLogs: Array.from(new Set([...s.brokenLogs, logId])),
      };
      return finishPromptOrAdvance(
        addLog(
          next,
          `Ein hilfsbereiter Biber entfernt: ${logObj?.label || 'Baumstamm'}!`,
          'good'
        ),
        s.afterPromptPhase || 'choose_action'
      );
    });

  const handleDornenfalleChoice = (bearIntercept: boolean) =>
    updateState((s) => {
      if (s.prompt?.type !== 'event_dornenfalle') return s;
      const { card, victim } = s.prompt;
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (!bearIntercept) {
        return triggerDamage(s, victim, 'Die Dornenfalle', nextPhase);
      }
      const test = createTest({
        source: 'dornenfalle_bear',
        title: 'Die Dornenfalle abfangen',
        description:
          'Der Bär versucht, den Schaden mit einem Kräftetest gegen 5 abzufangen!',
        roller: 'bear',
        allowedKinds: ['kraft'],
        difficulty: 5,
        cardImage: card.image,
        meta: { victim },
        state: s,
      });
      return { ...s, prompt: { type: 'test', test } };
    });

  const handleAnswerRiddle = (answer: string) =>
    updateState((s) => {
      if (s.prompt?.type !== 'event_riddle') return s;
      const card = s.prompt.card;
      const correct = answer === card.riddleAnswer;
      const charId = s.activeCharacter;
      const ch = s.characters[charId];
      let updatedChar = ch;
      let logText = `Waldrätsel (${card.title}): „${answer}“ war leider falsch (richtig: ${card.riddleAnswer}).`;
      if (correct) {
        updatedChar = {
          ...ch,
          treesIdentified: ch.treesIdentified + 1,
          stars: ch.stars + (card.riddleReward === 'star' ? 1 : 0),
          coins: ch.coins + (card.riddleReward === 'coin' ? 1 : 0),
        };
        logText = `Waldrätsel gelöst! ${ch.name} erkennt die ${card.riddleAnswer} (+1 ${card.riddleReward === 'star' ? 'Stern' : 'Waldmünze'}).`;
      }
      const next: GameState = {
        ...s,
        characters: { ...s.characters, [charId]: updatedChar },
        prompt: { ...s.prompt, answered: true, correct, chosen: answer },
      };
      return addLog(next, logText, correct ? 'good' : 'info');
    });

  const handleFinishRiddle = () =>
    updateState((s) => finishPromptOrAdvance(s, s.afterPromptPhase || 'choose_action'));

  const handleTimedChallengeResult = (success: boolean, detail: string) =>
    updateState((s) => {
      const charId = s.activeCharacter;
      const ch = s.characters[charId];
      let next = s;
      if (success) {
        next = {
          ...s,
          characters: { ...s.characters, [charId]: { ...ch, stars: ch.stars + 1 } },
        };
      }
      next = addLog(next, detail, success ? 'good' : 'info');
      return finishPromptOrAdvance(next, s.afterPromptPhase || 'choose_action');
    });

  const handleDwarfChoice = (help: boolean) =>
    updateState((s) => {
      const charId = s.activeCharacter;
      const ch = s.characters[charId];
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (!help || ch.coins < 1) {
        return finishPromptOrAdvance(
          addLog(s, `${ch.name} zieht am verlorenen Zwerg vorbei.`, 'info'),
          nextPhase
        );
      }
      const next: GameState = {
        ...s,
        characters: {
          ...s.characters,
          [charId]: {
            ...ch,
            coins: ch.coins - 1,
            stars: ch.stars + 2,
            coinsSpentOnHelpOrItems: ch.coinsSpentOnHelpOrItems + 1,
          },
        },
      };
      return finishPromptOrAdvance(
        addLog(next, `${ch.name} hilft dem verlorenen Zwerg (−1 Waldmünze, +2 Sterne)!`, 'good'),
        nextPhase
      );
    });

  const handleFishSwap = (
    give: 'coin' | 'star' | 'heart' | 'none',
    get?: 'coin' | 'star' | 'heart'
  ) =>
    updateState((s) => {
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (give === 'none' || !get) {
        return finishPromptOrAdvance(
          addLog(s, 'Der Kristallfisch schwimmt weiter – kein Tausch.', 'info'),
          nextPhase
        );
      }
      const charId = s.activeCharacter;
      const ch = { ...s.characters[charId] };
      if (give === 'coin') ch.coins -= 1;
      if (give === 'star') ch.stars -= 1;
      if (give === 'heart') ch.hearts -= 1;
      if (get === 'coin') ch.coins += 1;
      if (get === 'star') ch.stars += 1;
      if (get === 'heart') ch.hearts = Math.min(ch.maxHearts, ch.hearts + 1);
      const names = { coin: '1 Waldmünze', star: '1 Stern', heart: '1 Herz' };
      const next: GameState = {
        ...s,
        characters: { ...s.characters, [charId]: ch },
      };
      return finishPromptOrAdvance(
        addLog(
          next,
          `Der Kristallfisch tauscht für ${ch.name}: ${names[give]} → ${names[get]}.`,
          'magic'
        ),
        nextPhase
      );
    });

  const handleToadSwap = (
    action: 'coin_to_other' | 'coin_from_other' | 'heart_to_other' | 'heart_from_other' | 'none'
  ) =>
    updateState((s) => {
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (action === 'none') {
        return finishPromptOrAdvance(
          addLog(s, 'Die Moorkröte quakt – kein Tausch durchgeführt.', 'info'),
          nextPhase
        );
      }
      const aId = s.activeCharacter;
      const bId: CharacterId = aId === 'bear' ? 'hare' : 'bear';
      const a = { ...s.characters[aId] };
      const b = { ...s.characters[bId] };
      let msg = '';
      if (action === 'coin_to_other') {
        a.coins -= 1;
        b.coins += 1;
        msg = `Moorkröte: ${a.name} gibt ${b.name} 1 Waldmünze.`;
      } else if (action === 'coin_from_other') {
        b.coins -= 1;
        a.coins += 1;
        msg = `Moorkröte: ${b.name} gibt ${a.name} 1 Waldmünze.`;
      } else if (action === 'heart_to_other') {
        a.hearts -= 1;
        b.hearts += 1;
        msg = `Moorkröte: ${a.name} überträgt 1 Herz an ${b.name}.`;
      } else if (action === 'heart_from_other') {
        b.hearts -= 1;
        a.hearts += 1;
        msg = `Moorkröte: ${b.name} überträgt 1 Herz an ${a.name}.`;
      }
      const next: GameState = {
        ...s,
        characters: { ...s.characters, [aId]: a, [bId]: b },
      };
      return finishPromptOrAdvance(addLog(next, msg, 'magic'), nextPhase);
    });

  const handleEventRewardChoice = (reward: 'coin' | 'star') =>
    updateState((s) => {
      if (s.prompt?.type !== 'event_reward_choice') return s;
      const charId = s.prompt.characterId;
      const ch = s.characters[charId];
      const next: GameState = {
        ...s,
        characters: {
          ...s.characters,
          [charId]: {
            ...ch,
            coins: ch.coins + (reward === 'coin' ? 1 : 0),
            stars: ch.stars + (reward === 'star' ? 1 : 0),
          },
        },
      };
      return finishPromptOrAdvance(
        addLog(
          next,
          `${ch.name} wählt +1 ${reward === 'coin' ? 'Waldmünze' : 'Stern'} als Belohnung!`,
          'good'
        ),
        s.afterPromptPhase || 'choose_action'
      );
    });

  const handleDamageChoice = (useAmulet: boolean) =>
    updateState((s) => {
      if (s.prompt?.type !== 'damage_confirm') return s;
      const { characterId, reason } = s.prompt;
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (useAmulet) {
        const ch = s.characters[characterId];
        const next: GameState = {
          ...s,
          characters: {
            ...s.characters,
            [characterId]: {
              ...ch,
              items: ch.items.filter((i) => i !== 'schutzamulett'),
            },
          },
        };
        return finishPromptOrAdvance(
          addLog(
            next,
            `Schutzamulett! ${ch.name} wehrt den Herzverlust (${reason}) vollständig ab!`,
            'magic'
          ),
          nextPhase
        );
      }
      return applyHeartLossDirectly(s, characterId, reason, nextPhase);
    });

  const handleWitchAdvanceChoice = (useLanternHolder: CharacterId | null) =>
    updateState((s) => {
      if (s.prompt?.type !== 'witch_advance_confirm') return s;
      const { reason } = s.prompt;
      const nextPhase = s.afterPromptPhase || 'choose_action';
      if (useLanternHolder) {
        const holder = s.characters[useLanternHolder];
        const next: GameState = {
          ...s,
          prompt: null,
          characters: {
            ...s.characters,
            [useLanternHolder]: {
              ...holder,
              items: holder.items.filter((i) => i !== 'mondlaterne'),
            },
          },
        };
        const logged = addLog(
          next,
          `Mondlaterne! ${holder.name} hält die Schattenhexe auf – sie rückt nicht vor!`,
          'magic'
        );
        if (reason === 'round_end') {
          return startNextRound(logged);
        }
        return finishPromptOrAdvance(logged, nextPhase);
      }
      return advanceWitchDirectly(s, reason, nextPhase);
    });

  const handleBuyItem = (itemId: ItemId) =>
    updateState((s) => {
      if (s.prompt?.type === 'event_shopper') {
        return buyShopItem(s, s.activeCharacter, itemId, true);
      }
      if (s.prompt?.type === 'shop') {
        return buyShopItem(s, s.prompt.buyer, itemId, s.prompt.freeMode);
      }
      return s;
    });

  const handleHelpChoice = (kind: 'coin' | 'heart') =>
    updateState((s) => {
      if (s.prompt?.type !== 'help_modal') return s;
      const helperId = s.prompt.helper;
      const targetId: CharacterId = helperId === 'bear' ? 'hare' : 'bear';
      const helper = { ...s.characters[helperId] };
      const target = { ...s.characters[targetId] };
      helper.helpActionsUsed += 1;

      let msg = '';
      if (kind === 'coin') {
        helper.coins -= 1;
        helper.coinsSpentOnHelpOrItems += 1;
        target.coins += 1;
        msg = `${helper.name} hilft ${target.name} und gibt 1 Waldmünze ab.`;
      } else {
        target.hearts = Math.min(target.maxHearts, target.hearts + 1);
        msg = `${helper.name} hilft ${target.name} und heilt 1 Lebensherz.`;
      }

      const next: GameState = {
        ...s,
        actionTakenThisTurn: true,
        prompt: null,
        characters: { ...s.characters, [helperId]: helper, [targetId]: target },
      };
      return endCurrentCharacterTurn(addLog(next, msg, 'good'));
    });

  const handleStartFinaleTrial = (trial: 'wurzeln' | 'zauber' | 'kristalle') =>
    updateState((s) => {
      const charId = s.activeCharacter;
      let next = s;
      if (trial === 'wurzeln') {
        const test = createTest({
          source: 'finale_wurzeln',
          title: 'Final-Prüfung 1: Die Wurzeln öffnen',
          description: 'Kräftetest gegen Schwierigkeitsstufe 7! Bei Fehlschlag: −1 Herz.',
          roller: charId,
          allowedKinds: ['kraft'],
          difficulty: 7,
          state: next,
        });
        return {
          ...next,
          actionTakenThisTurn: true,
          prompt: { type: 'test', test },
          afterPromptPhase: 'choose_action',
        };
      }
      if (trial === 'zauber') {
        const test = createTest({
          source: 'finale_zauber',
          title: 'Final-Prüfung 2: Den Hexenzauber brechen',
          description:
            'Geschicklichkeitstest gegen Schwierigkeitsstufe 7! Bei Fehlschlag: −1 Herz.',
          roller: charId,
          allowedKinds: ['geschick'],
          difficulty: 7,
          state: next,
        });
        return {
          ...next,
          actionTakenThisTurn: true,
          prompt: { type: 'test', test },
          afterPromptPhase: 'choose_action',
        };
      }
      // Trial 3: spend 3 shared coins + roll 4+
      next = spendSharedCoins(next, 3, charId);
      next = addLog(
        next,
        'Bär und Hase legen gemeinsam 3 Waldmünzen für die 3. Final-Prüfung bereit!',
        'magic'
      );
      const test = createTest({
        source: 'finale_kristalle',
        title: 'Final-Prüfung 3: Mondkristalle einsetzen',
        description:
          '3 Waldmünzen wurden abgegeben. Würfle jetzt 4 oder höher! Bei Fehlschlag: −1 Herz.',
        roller: charId,
        allowedKinds: ['plain'],
        difficulty: 4,
        state: next,
      });
      return {
        ...next,
        actionTakenThisTurn: true,
        prompt: { type: 'test', test },
        afterPromptPhase: 'choose_action',
      };
    });

  const handlePeekSecret = (charId: CharacterId) => {
    if (!state) return;
    const goal = SECRET_GOALS_BY_ID[state.characters[charId].secretGoalId];
    const evalRes = evaluateSecretGoal(state, charId);
    setInspectedCard({
      image: goal.image,
      title: `Geheimziel (${state.characters[charId].name}): ${goal.title}`,
      desc: `${goal.description} — Stand: ${evalRes.fulfilled ? 'Erfüllt (+3 Sterne bei Sieg!)' : evalRes.progressText}`,
    });
  };

  if (showTutorial && !state) {
    return (
      <TabletopTutorial
        onExit={() => setShowTutorial(false)}
        onStartSolo={() => {
          setShowTutorial(false);
          setState(createInitialGameState('standard'));
        }}
      />
    );
  }

  if (!state) {
    return (
      <>
        <TitleScreen
          hasSavedGame={hasSavedGame}
          highScore={highScore}
          onStartNew={handleStartNew}
          onResume={handleResume}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenRules={() => setShowRules(true)}
        />
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </>
    );
  }

  const crystalsCount = state.crystalsCollectedOrder.length;
  const totalStars = state.characters.bear.stars + state.characters.hare.stars;
  const finaleDoneCount = Object.values(state.finale).filter(Boolean).length;

  return (
    <div className="game-shell">
      {/* TOP HUD BAR */}
      <header className="top-bar">
        <div className="brand-mini">
          <h2>Guardians of the Forest · Solo</h2>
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

          <span className="pill stars" title="Gesammelte Sterne (zzgl. Geheimziel-Bonus bei Sieg)">
            <Star size={14} fill="#facc15" /> Sterne: {totalStars}
          </span>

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
          <button
            type="button"
            className="icon-btn"
            onClick={() => setState(createInitialGameState(state.difficulty))}
            title="Neues Spiel starten"
          >
            <RotateCcw size={14} /> Neu
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setState(null)}
            title="Zurück zum Titelbildschirm"
          >
            <Home size={14} /> Menü
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="workspace-grid">
        <div className="board-column">
          <GameBoard state={state} onSelectMove={handleSelectMove} />
          <ActionBar
            state={state}
            onRollMove={handleRollMove}
            onRerollMoveFeather={handleRerollMoveFeather}
            onActionSearch={handleActionSearch}
            onActionRest={handleActionRest}
            onActionTrade={handleActionTrade}
            onActionHelp={handleActionHelp}
            onActionExplore={handleActionExplore}
            onActionFinale={handleActionFinale}
            onEndTurn={handleEndTurn}
          />
        </div>

        <aside className="sidebar">
          <CharacterPanel
            state={state}
            onUseItem={handleUseItem}
            onPeekSecret={handlePeekSecret}
            onInspectCard={(image, title, desc) => setInspectedCard({ image, title, desc })}
          />

          <div className="log-panel">
            <h4>
              <span>Abenteuer-Chronik</span>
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
          </div>
        </aside>
      </div>

      {/* INTERACTIVE GAME PROMPT MODAL */}
      <PromptModal
        state={state}
        onZaubertrankChoice={handleZaubertrankChoice}
        onSelectTestKind={handleSelectTestKind}
        onRollTest={handleRollTest}
        onConfirmTest={handleConfirmTest}
        onResolveEventCard={handleResolveEventCard}
        onBeaverRemoveLog={handleBeaverRemoveLog}
        onDornenfalleChoice={handleDornenfalleChoice}
        onAnswerRiddle={handleAnswerRiddle}
        onFinishRiddle={handleFinishRiddle}
        onTimedChallengeResult={handleTimedChallengeResult}
        onDwarfChoice={handleDwarfChoice}
        onFishSwap={handleFishSwap}
        onToadSwap={handleToadSwap}
        onEventRewardChoice={handleEventRewardChoice}
        onDamageChoice={handleDamageChoice}
        onWitchAdvanceChoice={handleWitchAdvanceChoice}
        onBuyItem={handleBuyItem}
        onCloseOptionalPrompt={() => updateState((s) => ({ ...s, prompt: null }))}
        onHelpChoice={handleHelpChoice}
        onStartFinaleTrial={handleStartFinaleTrial}
      />

      {/* GAME OVER MODAL */}
      <GameOverModal
        state={state}
        onPlayAgain={() => setState(createInitialGameState(state.difficulty))}
        onBackToTitle={() => setState(null)}
      />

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
                  Zum Kaufen betritt das Pilzdorf (Felder 10–14) und wähle die Aktion „Handeln“.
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
