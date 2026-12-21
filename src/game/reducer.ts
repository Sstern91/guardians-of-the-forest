import { LOG_BARRIERS } from './boardData';
import {
  addLog,
  advanceWitchDirectly,
  applyHeartLossDirectly,
  buyShopItem,
  confirmActiveTest,
  createTest,
  drawEventCard,
  endCurrentCharacterTurn,
  executeMove,
  finishPromptOrAdvance,
  getCharBonus,
  getPlayer,
  getTeamPlayers,
  rerollMovementWithFeather,
  rollActiveTest,
  rollMovement,
  spendSharedCoins,
  startEventCardResolution,
  startNextRound,
  triggerDamage,
  updatePlayer,
  useItemAnytime,
} from './engine';
import { CharacterId, GameAction, GameState } from './types';

/** Pure deterministic reducer shared by Host (online) and Local Pass & Play */
export function applyGameAction(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SELECT_TEAM_PLAYER': {
      const target = state.players.find((p) => p.id === action.playerId);
      if (!target || target.team !== state.activeCharacter) return state;
      if (state.activePlayerId === target.id) return state;
      const next = { ...state, activePlayerId: target.id };
      return addLog(next, `${target.name} übernimmt diesen Zug für ${state.characters[target.team].name}.`, 'info');
    }

    case 'ROLL_MOVE':
      return rollMovement(state);

    case 'REROLL_MOVE_FEATHER':
      return rerollMovementWithFeather(state);

    case 'EXECUTE_MOVE':
      return executeMove(state, action.nodeId);

    case 'ACTION_SEARCH': {
      const test = createTest({
        source: 'suchen',
        title: 'Aktion: Suchen',
        description: 'Würfle eine 4, 5 oder 6, um 1 Waldmünze für euer Team zu finden!',
        roller: state.activeCharacter,
        rollerPlayerId: state.activePlayerId,
        allowedKinds: ['plain'],
        difficulty: 4,
        state,
      });
      return {
        ...state,
        actionTakenThisTurn: true,
        prompt: { type: 'test', test },
        afterPromptPhase: 'choose_action',
      };
    }

    case 'ACTION_REST': {
      const ch = state.characters[state.activeCharacter];
      if (ch.hearts >= ch.maxHearts) return state;
      const next: GameState = {
        ...state,
        actionTakenThisTurn: true,
        characters: {
          ...state.characters,
          [state.activeCharacter]: { ...ch, hearts: Math.min(ch.maxHearts, ch.hearts + 1) },
        },
      };
      return endCurrentCharacterTurn(
        addLog(next, `${ch.name} ruht sich aus und stellt 1 Lebensherz wieder her.`, 'good')
      );
    }

    case 'ACTION_TRADE':
      return {
        ...state,
        prompt: {
          type: 'shop',
          freeMode: false,
          buyer: state.activeCharacter,
          buyerPlayerId: state.activePlayerId,
        },
      };

    case 'ACTION_HELP':
      return {
        ...state,
        prompt: {
          type: 'help_modal',
          helper: state.activeCharacter,
          helperPlayerId: state.activePlayerId,
        },
      };

    case 'ACTION_EXPLORE': {
      const drawn = drawEventCard(state);
      const activePlayer = getPlayer(drawn.state, state.activePlayerId);
      const ch = drawn.state.characters[state.activeCharacter];
      const logged = addLog(
        drawn.state,
        `${activePlayer.name} (${ch.name}) erkundet den Wald und zieht „${drawn.card.title}“.`,
        'magic'
      );
      return {
        ...logged,
        actionTakenThisTurn: true,
        prompt: { type: 'event_reveal', card: drawn.card, fromAction: true },
        afterPromptPhase: 'choose_action',
      };
    }

    case 'ACTION_FINALE':
      return {
        ...state,
        prompt: {
          type: 'finale_modal',
          characterId: state.activeCharacter,
          playerId: state.activePlayerId,
        },
      };

    case 'END_TURN': {
      const ch = state.characters[state.activeCharacter];
      const p = getPlayer(state, state.activePlayerId);
      return endCurrentCharacterTurn(addLog(state, `${p.name} (${ch.name}) beendet den Zug.`, 'info'));
    }

    case 'USE_ITEM':
      return useItemAnytime(state, action.charId, action.itemId);

    case 'ZAUBERTRANK_CHOICE': {
      if (state.prompt?.type !== 'zaubertrank') return state;
      const { playerId } = state.prompt;
      const player = getPlayer(state, playerId);
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (action.choice === 'star') {
        const next = updatePlayer(state, playerId, (p) => ({ ...p, stars: p.stars + 1 }));
        return finishPromptOrAdvance(
          addLog(next, `Zaubertrank! ${player.name} erhält 1 persönlichen Stern.`, 'good'),
          nextPhase
        );
      } else {
        const newShadow = Math.max(0, state.shadowPos - 1);
        return finishPromptOrAdvance(
          addLog(
            { ...state, shadowPos: newShadow },
            `Zaubertrank! Die Schattenhexe weicht auf Feld ${newShadow} zurück.`,
            'good'
          ),
          nextPhase
        );
      }
    }

    case 'SELECT_TEST_KIND': {
      if (state.prompt?.type !== 'test') return state;
      return {
        ...state,
        prompt: {
          type: 'test',
          test: {
            ...state.prompt.test,
            chosenKind: action.kind,
            bonus: getCharBonus(state.prompt.test.roller, action.kind),
          },
        },
      };
    }

    case 'SET_PROMPT_RESPONDER': {
      const newPlayer = state.players.find((p) => p.id === action.playerId);
      if (!newPlayer || !state.prompt) return state;
      if (
        state.prompt.type === 'event_riddle' ||
        state.prompt.type === 'event_fox' ||
        state.prompt.type === 'event_owl' ||
        state.prompt.type === 'event_fairy'
      ) {
        return addLog(
          { ...state, prompt: { ...state.prompt, responderPlayerId: newPlayer.id } },
          `${newPlayer.name} übernimmt die Herausforderung!`,
          'magic'
        );
      }
      if (state.prompt.type === 'test' && state.prompt.test.allowPlayerSwitch && !state.prompt.test.resolved) {
        const newRoller = newPlayer.team;
        const kind = state.prompt.test.chosenKind;
        return addLog(
          {
            ...state,
            prompt: {
              type: 'test',
              test: {
                ...state.prompt.test,
                roller: newRoller,
                rollerPlayerId: newPlayer.id,
                bonus: getCharBonus(newRoller, kind),
                canUseFeather: state.characters[newRoller].items.includes('zauberfeder'),
              },
            },
          },
          `${newPlayer.name} (${state.characters[newRoller].name}) übernimmt den Test!`,
          'magic'
        );
      }
      return state;
    }

    case 'ROLL_TEST':
      return rollActiveTest(state, action.reroll);

    case 'CONFIRM_TEST':
      return confirmActiveTest(state);

    case 'RESOLVE_EVENT_CARD': {
      if (state.prompt?.type !== 'event_reveal') return state;
      return startEventCardResolution(state, state.prompt.card, state.prompt.fromAction);
    }

    case 'BEAVER_REMOVE_LOG': {
      const logObj = LOG_BARRIERS.find((l) => l.id === action.logId);
      const next: GameState = {
        ...state,
        brokenLogs: Array.from(new Set([...state.brokenLogs, action.logId])),
      };
      return finishPromptOrAdvance(
        addLog(next, `Ein hilfsbereiter Biber entfernt: ${logObj?.label || 'Baumstamm'}!`, 'good'),
        state.afterPromptPhase || 'choose_action'
      );
    }

    case 'DORNENFALLE_CHOICE': {
      if (state.prompt?.type !== 'event_dornenfalle') return state;
      const { card, victim } = state.prompt;
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (!action.bearIntercept) {
        return triggerDamage(state, victim, 'Die Dornenfalle', nextPhase);
      }
      const bearPlayer = getTeamPlayers(state, 'bear')[0] || state.players[0];
      const test = createTest({
        source: 'dornenfalle_bear',
        title: 'Die Dornenfalle abfangen',
        description: 'Der Bär versucht, den Schaden mit einem Kräftetest gegen 5 abzufangen!',
        roller: 'bear',
        rollerPlayerId: bearPlayer.id,
        allowedKinds: ['kraft'],
        difficulty: 5,
        cardImage: card.image,
        meta: { victim },
        state,
      });
      return { ...state, prompt: { type: 'test', test } };
    }

    case 'ANSWER_RIDDLE': {
      if (state.prompt?.type !== 'event_riddle') return state;
      const { card, responderPlayerId } = state.prompt;
      const correct = action.answer === card.riddleAnswer;
      const responder = getPlayer(state, responderPlayerId);
      let next = state;
      let logText = `Waldrätsel (${card.title}): „${action.answer}“ war leider falsch (richtig: ${card.riddleAnswer}).`;

      if (correct) {
        next = updatePlayer(next, responderPlayerId, (p) => ({
          ...p,
          treesIdentified: p.treesIdentified + 1,
          stars: p.stars + (card.riddleReward === 'star' ? 1 : 0),
        }));
        if (card.riddleReward === 'coin') {
          const team = responder.team;
          next = {
            ...next,
            characters: {
              ...next.characters,
              [team]: { ...next.characters[team], coins: next.characters[team].coins + 1 },
            },
          };
        }
        logText = `Waldrätsel gelöst! ${responder.name} erkennt die ${card.riddleAnswer} (+1 ${card.riddleReward === 'star' ? 'Stern' : 'Waldmünze'}).`;
      }

      next = {
        ...next,
        prompt: { ...state.prompt, answered: true, correct, chosen: action.answer },
      };
      return addLog(next, logText, correct ? 'good' : 'info');
    }

    case 'FINISH_RIDDLE':
      return finishPromptOrAdvance(state, state.afterPromptPhase || 'choose_action');

    case 'TIMED_CHALLENGE_RESULT': {
      let responderId = state.activePlayerId;
      if (
        state.prompt?.type === 'event_fox' ||
        state.prompt?.type === 'event_owl' ||
        state.prompt?.type === 'event_fairy'
      ) {
        responderId = state.prompt.responderPlayerId;
      }
      let next = state;
      if (action.success) {
        next = updatePlayer(next, responderId, (p) => ({ ...p, stars: p.stars + 1 }));
      }
      next = addLog(next, action.detail, action.success ? 'good' : 'info');
      return finishPromptOrAdvance(next, state.afterPromptPhase || 'choose_action');
    }

    case 'DWARF_CHOICE': {
      const charId = state.activeCharacter;
      const ch = state.characters[charId];
      const activePlayer = getPlayer(state, state.activePlayerId);
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (!action.help || ch.coins < 1) {
        return finishPromptOrAdvance(
          addLog(state, `${activePlayer.name} zieht am verlorenen Zwerg vorbei.`, 'info'),
          nextPhase
        );
      }
      let next: GameState = {
        ...state,
        characters: {
          ...state.characters,
          [charId]: { ...ch, coins: ch.coins - 1 },
        },
      };
      next = updatePlayer(next, activePlayer.id, (p) => ({
        ...p,
        stars: p.stars + 2,
        coinsSpentOnHelpOrItems: p.coinsSpentOnHelpOrItems + 1,
      }));
      return finishPromptOrAdvance(
        addLog(
          next,
          `${activePlayer.name} hilft dem verlorenen Zwerg (−1 Team-Waldmünze, +2 persönliche Sterne)!`,
          'good'
        ),
        nextPhase
      );
    }

    case 'FISH_SWAP': {
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (action.give === 'none' || !action.get) {
        return finishPromptOrAdvance(
          addLog(state, 'Der Kristallfisch schwimmt weiter – kein Tausch.', 'info'),
          nextPhase
        );
      }
      const charId = state.activeCharacter;
      const ch = { ...state.characters[charId] };
      const player = getPlayer(state, state.activePlayerId);
      let starsDelta = 0;

      if (action.give === 'coin') ch.coins -= 1;
      if (action.give === 'star') starsDelta -= 1;
      if (action.give === 'heart') ch.hearts -= 1;

      if (action.get === 'coin') ch.coins += 1;
      if (action.get === 'star') starsDelta += 1;
      if (action.get === 'heart') ch.hearts = Math.min(ch.maxHearts, ch.hearts + 1);

      let next: GameState = {
        ...state,
        characters: { ...state.characters, [charId]: ch },
      };
      if (starsDelta !== 0) {
        next = updatePlayer(next, player.id, (p) => ({ ...p, stars: Math.max(0, p.stars + starsDelta) }));
      }
      const names = { coin: '1 Waldmünze', star: '1 Stern', heart: '1 Herz' };
      return finishPromptOrAdvance(
        addLog(
          next,
          `Der Kristallfisch tauscht für ${player.name}: ${names[action.give]} → ${names[action.get]}.`,
          'magic'
        ),
        nextPhase
      );
    }

    case 'TOAD_SWAP': {
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (action.action === 'none') {
        return finishPromptOrAdvance(
          addLog(state, 'Die Moorkröte quakt – kein Tausch durchgeführt.', 'info'),
          nextPhase
        );
      }
      const aId = state.activeCharacter;
      const bId: CharacterId = aId === 'bear' ? 'hare' : 'bear';
      const a = { ...state.characters[aId] };
      const b = { ...state.characters[bId] };
      let msg = '';
      if (action.action === 'coin_to_other') {
        a.coins -= 1;
        b.coins += 1;
        msg = `Moorkröte: ${a.name} gibt ${b.name} 1 Waldmünze.`;
      } else if (action.action === 'coin_from_other') {
        b.coins -= 1;
        a.coins += 1;
        msg = `Moorkröte: ${b.name} gibt ${a.name} 1 Waldmünze.`;
      } else if (action.action === 'heart_to_other') {
        a.hearts -= 1;
        b.hearts += 1;
        msg = `Moorkröte: ${a.name} überträgt 1 Herz an ${b.name}.`;
      } else if (action.action === 'heart_from_other') {
        b.hearts -= 1;
        a.hearts += 1;
        msg = `Moorkröte: ${b.name} überträgt 1 Herz an ${a.name}.`;
      }
      const next: GameState = {
        ...state,
        characters: { ...state.characters, [aId]: a, [bId]: b },
      };
      return finishPromptOrAdvance(addLog(next, msg, 'magic'), nextPhase);
    }

    case 'EVENT_REWARD_CHOICE': {
      if (state.prompt?.type !== 'event_reward_choice') return state;
      const { characterId, playerId } = state.prompt;
      const player = getPlayer(state, playerId);
      let next = state;
      if (action.reward === 'coin') {
        next = {
          ...next,
          characters: {
            ...next.characters,
            [characterId]: {
              ...next.characters[characterId],
              coins: next.characters[characterId].coins + 1,
            },
          },
        };
      } else {
        next = updatePlayer(next, playerId, (p) => ({ ...p, stars: p.stars + 1 }));
      }
      return finishPromptOrAdvance(
        addLog(
          next,
          `${player.name} wählt +1 ${action.reward === 'coin' ? 'Team-Waldmünze' : 'persönlichen Stern'} als Belohnung!`,
          'good'
        ),
        state.afterPromptPhase || 'choose_action'
      );
    }

    case 'DAMAGE_CHOICE': {
      if (state.prompt?.type !== 'damage_confirm') return state;
      const { characterId, reason } = state.prompt;
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (action.useAmulet) {
        const ch = state.characters[characterId];
        const next: GameState = {
          ...state,
          characters: {
            ...state.characters,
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
      return applyHeartLossDirectly(state, characterId, reason, nextPhase);
    }

    case 'WITCH_ADVANCE_CHOICE': {
      if (state.prompt?.type !== 'witch_advance_confirm') return state;
      const { reason } = state.prompt;
      const nextPhase = state.afterPromptPhase || 'choose_action';
      if (action.useLanternHolder) {
        const holder = state.characters[action.useLanternHolder];
        const next: GameState = {
          ...state,
          prompt: null,
          characters: {
            ...state.characters,
            [action.useLanternHolder]: {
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
        if (reason === 'round_end') return startNextRound(logged);
        return finishPromptOrAdvance(logged, nextPhase);
      }
      return advanceWitchDirectly(state, reason, nextPhase);
    }

    case 'BUY_ITEM': {
      if (state.prompt?.type === 'event_shopper') {
        return buyShopItem(state, state.activeCharacter, state.activePlayerId, action.itemId, true);
      }
      if (state.prompt?.type === 'shop') {
        return buyShopItem(
          state,
          state.prompt.buyer,
          state.prompt.buyerPlayerId,
          action.itemId,
          state.prompt.freeMode
        );
      }
      return state;
    }

    case 'CLOSE_OPTIONAL_PROMPT':
      return { ...state, prompt: null };

    case 'HELP_CHOICE': {
      if (state.prompt?.type !== 'help_modal') return state;
      const { helper: helperId, helperPlayerId } = state.prompt;
      const targetId: CharacterId = helperId === 'bear' ? 'hare' : 'bear';
      const helper = { ...state.characters[helperId] };
      const target = { ...state.characters[targetId] };
      const helperPlayer = getPlayer(state, helperPlayerId);

      let msg = '';
      let spentCoin = 0;
      if (action.kind === 'coin') {
        helper.coins -= 1;
        target.coins += 1;
        spentCoin = 1;
        msg = `${helperPlayer.name} (${helper.name}) hilft ${target.name} und gibt 1 Waldmünze ab.`;
      } else {
        target.hearts = Math.min(target.maxHearts, target.hearts + 1);
        msg = `${helperPlayer.name} (${helper.name}) hilft ${target.name} und heilt 1 Lebensherz.`;
      }

      let next: GameState = {
        ...state,
        actionTakenThisTurn: true,
        prompt: null,
        characters: { ...state.characters, [helperId]: helper, [targetId]: target },
      };
      next = updatePlayer(next, helperPlayerId, (p) => ({
        ...p,
        helpActionsUsed: p.helpActionsUsed + 1,
        coinsSpentOnHelpOrItems: p.coinsSpentOnHelpOrItems + spentCoin,
      }));
      return endCurrentCharacterTurn(addLog(next, msg, 'good'));
    }

    case 'START_FINALE_TRIAL': {
      const charId = state.activeCharacter;
      const playerId = state.activePlayerId;
      let next = state;
      if (action.trial === 'wurzeln') {
        const test = createTest({
          source: 'finale_wurzeln',
          title: 'Final-Prüfung 1: Die Wurzeln öffnen',
          description: 'Kräftetest gegen Schwierigkeitsstufe 7! Bei Fehlschlag: −1 Herz.',
          roller: charId,
          rollerPlayerId: playerId,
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
      if (action.trial === 'zauber') {
        const test = createTest({
          source: 'finale_zauber',
          title: 'Final-Prüfung 2: Den Hexenzauber brechen',
          description:
            'Geschicklichkeitstest gegen Schwierigkeitsstufe 7! Bei Fehlschlag: −1 Herz.',
          roller: charId,
          rollerPlayerId: playerId,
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
      next = spendSharedCoins(next, 3, charId);
      next = addLog(
        next,
        'Team Bär und Team Hase legen gemeinsam 3 Waldmünzen für die 3. Final-Prüfung bereit!',
        'magic'
      );
      const test = createTest({
        source: 'finale_kristalle',
        title: 'Final-Prüfung 3: Mondkristalle einsetzen',
        description:
          '3 Waldmünzen wurden abgegeben. Würfle jetzt 4 oder höher! Bei Fehlschlag: −1 Herz.',
        roller: charId,
        rollerPlayerId: playerId,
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
    }

    case 'SEND_CHAT': {
      const clean = action.text.trim();
      if (!clean) return state;
      return addLog(state, `💬 ${action.senderName}: ${clean}`, 'chat');
    }

    default:
      return state;
  }
}
