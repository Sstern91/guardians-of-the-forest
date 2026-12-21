export type CharacterId = 'bear' | 'hare';

export type PlayMode = 'solo' | 'online' | 'local';

export type RegionId =
  | 'fluesterwald'
  | 'pilzdorf'
  | 'kristallsee'
  | 'drachenberg'
  | 'schattenmoor'
  | 'herz';

export type FieldType =
  | 'zuhause'
  | 'stein'
  | 'ereignis'
  | 'schatzkiste'
  | 'schattengefahr'
  | 'zaubertrank'
  | 'kristall'
  | 'herzfeld'
  | 'herz_des_waldes';

export type NodeId = string; // 'zuhause', '1'..'28', '30'..'37', 'herz'

export interface BoardNode {
  id: NodeId;
  label: string;
  number?: number;
  type: FieldType;
  region: RegionId;
  x: number;
  y: number;
  next?: NodeId;
  prev?: NodeId;
  isPilzdorf?: boolean;
  isShortcutJunction?: boolean;
}

export interface LogBarrier {
  id: string;
  from: NodeId;
  to: NodeId;
  x: number;
  y: number;
  label: string;
}

export type ItemId =
  | 'heiltrank'
  | 'zauberfeder'
  | 'mondlaterne'
  | 'kompass'
  | 'zauberpilz'
  | 'schutzamulett';

export interface ItemCard {
  id: ItemId;
  name: string;
  cost: number;
  description: string;
  image: string;
  timing: 'anytime' | 'reroll' | 'witch' | 'move_boost' | 'damage';
}

export type EventCategory =
  | 'bonus'
  | 'danger'
  | 'riddle'
  | 'creature'
  | 'trade'
  | 'movement';

export interface EventCard {
  id: string;
  page: number;
  title: string;
  text: string;
  image: string;
  category: EventCategory;
  riddleAnswer?: string;
  riddleOptions?: string[];
  riddleReward?: 'star' | 'coin';
}

export interface SecretGoal {
  id: string;
  page: number;
  title: string;
  description: string;
  image: string;
  rewardStars: number;
}

export type DifficultyId = 'relaxed' | 'standard' | 'hard';

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  subtitle: string;
  maxShadow: number;
  startingCoins: number;
}

export interface LobbyPlayerConfig {
  id: string;
  name: string;
  team: CharacterId;
  color: string;
  isHost?: boolean;
  connected?: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  team: CharacterId;
  color: string;
  stars: number; // Personal stars!
  secretGoalId: string; // Personal secret goal!
  // Personal stats for Geheimziele
  regionsVisited: RegionId[];
  treesIdentified: number;
  helpActionsUsed: number;
  dangerTestsPassed: number;
  testsPassed: number;
  itemsBought: number;
  crystalsCollected: number;
  coinsSpentOnHelpOrItems: number;
  rolledSix: boolean;
}

export interface CharacterState {
  id: CharacterId;
  name: string;
  position: NodeId;
  hearts: number;
  maxHearts: number;
  coins: number; // Team coins!
  items: ItemId[]; // Team items!
  rerollUsedThisRound: boolean;
  skipNextTurn: boolean;
  fogDebuff: boolean;
  compassBonus: boolean;
}

export type TestKind = 'kraft' | 'geschick' | 'plain';

export interface ActiveTest {
  id: string;
  source:
    | 'schattengefahr'
    | 'kristall'
    | 'suchen'
    | 'dornenfalle_bear'
    | 'schattenpruefung'
    | 'waldtroll'
    | 'traumdrache'
    | 'event_hase'
    | 'event_baer'
    | 'finale_wurzeln'
    | 'finale_zauber'
    | 'finale_kristalle';
  title: string;
  description: string;
  roller: CharacterId; // Which figure's stats/bonuses apply
  rollerPlayerId: string; // Which individual player gets personal star/stats credit!
  allowPlayerSwitch?: boolean; // For Erkunden Waldbewohner tests
  allowedKinds: TestKind[];
  chosenKind: TestKind;
  difficulty: number;
  rawRoll: number | null;
  bonus: number;
  resolved: boolean;
  success: boolean | null;
  canUseCharReroll: boolean;
  canUseFeather: boolean;
  cardImage?: string;
  meta?: Record<string, string | number>;
}

export type PromptState =
  | { type: 'zaubertrank'; characterId: CharacterId; playerId: string }
  | { type: 'test'; test: ActiveTest }
  | { type: 'event_reveal'; card: EventCard; fromAction: boolean }
  | { type: 'event_beaver'; card: EventCard }
  | { type: 'event_dornenfalle'; card: EventCard; victim: CharacterId }
  | {
      type: 'event_riddle';
      card: EventCard;
      responderPlayerId: string;
      allowTakeover: boolean;
      answered?: boolean;
      correct?: boolean;
      chosen?: string;
    }
  | { type: 'event_fox'; card: EventCard; responderPlayerId: string; allowTakeover: boolean }
  | { type: 'event_owl'; card: EventCard; responderPlayerId: string; allowTakeover: boolean }
  | { type: 'event_fairy'; card: EventCard; responderPlayerId: string; allowTakeover: boolean }
  | { type: 'event_dwarf'; card: EventCard }
  | { type: 'event_fish'; card: EventCard }
  | { type: 'event_toad'; card: EventCard }
  | { type: 'event_shopper'; card: EventCard }
  | { type: 'event_reward_choice'; card: EventCard; characterId: CharacterId; playerId: string }
  | { type: 'damage_confirm'; characterId: CharacterId; reason: string }
  | { type: 'witch_advance_confirm'; reason: 'round_end' | 'rabe' }
  | { type: 'shop'; freeMode: boolean; buyer: CharacterId; buyerPlayerId: string }
  | { type: 'help_modal'; helper: CharacterId; helperPlayerId: string }
  | { type: 'finale_modal'; characterId: CharacterId; playerId: string };

export type TurnPhase =
  | 'roll_move'
  | 'select_move'
  | 'resolve_field'
  | 'choose_action'
  | 'bonus_move'
  | 'game_over';

export interface FinaleState {
  wurzeln: CharacterId | null;
  zauber: CharacterId | null;
  kristalle: CharacterId | null;
}

export interface LogEntry {
  id: string;
  round: number;
  text: string;
  tone: 'info' | 'good' | 'bad' | 'magic' | 'witch' | 'chat';
}

export interface MoveOption {
  nodeId: NodeId;
  steps: number;
  path: NodeId[];
  usedShortcut: boolean;
  breaksLogs: string[];
}

export interface GameState {
  started: boolean;
  playMode: PlayMode;
  difficulty: DifficultyId;
  round: number;
  activeCharacter: CharacterId;
  activePlayerId: string; // Current acting player within the active team
  teamTurnIndex: Record<CharacterId, number>; // Rotation counter per team
  phase: TurnPhase;
  shadowPos: number;
  maxShadow: number;
  players: PlayerState[];
  characters: Record<CharacterId, CharacterState>;
  crystalsOnBoard: Record<'12' | '19' | '33', boolean>;
  crystalsCollectedOrder: Array<{ field: '12' | '19' | '33'; by: CharacterId; playerId: string }>;
  brokenLogs: string[];
  shopAvailable: ItemId[];
  eventDeck: string[];
  eventDiscard: string[];
  moveRollRaw: number | null;
  moveRollTotal: number | null;
  moveOptions: MoveOption[];
  bonusMoveLabel: string | null;
  actionTakenThisTurn: boolean;
  prompt: PromptState | null;
  afterPromptPhase: TurnPhase | null;
  finale: FinaleState;
  outcome: 'playing' | 'victory' | 'defeat_shadow' | 'defeat_hearts';
  log: LogEntry[];
}

export type GameAction =
  | { type: 'SELECT_TEAM_PLAYER'; playerId: string }
  | { type: 'ROLL_MOVE' }
  | { type: 'REROLL_MOVE_FEATHER' }
  | { type: 'EXECUTE_MOVE'; nodeId: NodeId }
  | { type: 'ACTION_SEARCH' }
  | { type: 'ACTION_REST' }
  | { type: 'ACTION_TRADE' }
  | { type: 'ACTION_HELP' }
  | { type: 'ACTION_EXPLORE' }
  | { type: 'ACTION_FINALE' }
  | { type: 'END_TURN' }
  | { type: 'USE_ITEM'; charId: CharacterId; itemId: ItemId }
  | { type: 'ZAUBERTRANK_CHOICE'; choice: 'star' | 'shadow' }
  | { type: 'SELECT_TEST_KIND'; kind: TestKind }
  | { type: 'SET_PROMPT_RESPONDER'; playerId: string }
  | { type: 'ROLL_TEST'; reroll?: 'char' | 'feather' }
  | { type: 'CONFIRM_TEST' }
  | { type: 'RESOLVE_EVENT_CARD' }
  | { type: 'BEAVER_REMOVE_LOG'; logId: string }
  | { type: 'DORNENFALLE_CHOICE'; bearIntercept: boolean }
  | { type: 'ANSWER_RIDDLE'; answer: string }
  | { type: 'FINISH_RIDDLE' }
  | { type: 'TIMED_CHALLENGE_RESULT'; success: boolean; detail: string }
  | { type: 'DWARF_CHOICE'; help: boolean }
  | { type: 'FISH_SWAP'; give: 'coin' | 'star' | 'heart' | 'none'; get?: 'coin' | 'star' | 'heart' }
  | {
      type: 'TOAD_SWAP';
      action: 'coin_to_other' | 'coin_from_other' | 'heart_to_other' | 'heart_from_other' | 'none';
    }
  | { type: 'EVENT_REWARD_CHOICE'; reward: 'coin' | 'star' }
  | { type: 'DAMAGE_CHOICE'; useAmulet: boolean }
  | { type: 'WITCH_ADVANCE_CHOICE'; useLanternHolder: CharacterId | null }
  | { type: 'BUY_ITEM'; itemId: ItemId }
  | { type: 'CLOSE_OPTIONAL_PROMPT' }
  | { type: 'HELP_CHOICE'; kind: 'coin' | 'heart' }
  | { type: 'START_FINALE_TRIAL'; trial: 'wurzeln' | 'zauber' | 'kristalle' }
  | { type: 'SEND_CHAT'; senderName: string; text: string };
