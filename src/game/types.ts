export type CharacterId = 'bear' | 'hare';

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
  x: number; // 0..100 percentage on spielplan.webp
  y: number; // 0..100 percentage on spielplan.webp
  next?: NodeId; // standard clockwise next field
  prev?: NodeId; // previous field (for Der Sturm moving 2 back)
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

export interface CharacterState {
  id: CharacterId;
  name: string;
  position: NodeId;
  hearts: number;
  maxHearts: number;
  coins: number;
  stars: number;
  items: ItemId[];
  rerollUsedThisRound: boolean;
  skipNextTurn: boolean;
  fogDebuff: boolean; // Dichter Nebel: next movement roll capped at 3
  compassBonus: boolean; // Goldener Kompass: next movement +3
  secretGoalId: string;
  // Tracking stats for Geheimziele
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
  roller: CharacterId;
  allowedKinds: TestKind[]; // e.g. ['kraft', 'geschick'] or ['kraft'] or ['plain']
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
  | { type: 'zaubertrank'; characterId: CharacterId }
  | { type: 'test'; test: ActiveTest }
  | { type: 'event_reveal'; card: EventCard; fromAction: boolean }
  | { type: 'event_beaver'; card: EventCard }
  | { type: 'event_dornenfalle'; card: EventCard; victim: CharacterId }
  | { type: 'event_riddle'; card: EventCard; answered?: boolean; correct?: boolean; chosen?: string }
  | { type: 'event_fox'; card: EventCard }
  | { type: 'event_owl'; card: EventCard }
  | { type: 'event_fairy'; card: EventCard }
  | { type: 'event_dwarf'; card: EventCard }
  | { type: 'event_fish'; card: EventCard }
  | { type: 'event_toad'; card: EventCard }
  | { type: 'event_shopper'; card: EventCard }
  | { type: 'event_reward_choice'; card: EventCard; characterId: CharacterId }
  | { type: 'damage_confirm'; characterId: CharacterId; reason: string; afterAction?: 'continue' | 'turn_phase' }
  | { type: 'witch_advance_confirm'; reason: 'round_end' | 'rabe' }
  | { type: 'shop'; freeMode: boolean; buyer: CharacterId }
  | { type: 'help_modal'; helper: CharacterId }
  | { type: 'finale_modal'; characterId: CharacterId };

export type TurnPhase =
  | 'roll_move'
  | 'select_move'
  | 'resolve_field'
  | 'choose_action'
  | 'bonus_move'
  | 'game_over';

export interface FinaleState {
  wurzeln: CharacterId | null; // Krafttest 7
  zauber: CharacterId | null; // Geschicktest 7
  kristalle: CharacterId | null; // 3 Waldmünzen + 4+
}

export interface LogEntry {
  id: string;
  round: number;
  text: string;
  tone: 'info' | 'good' | 'bad' | 'magic' | 'witch';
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
  difficulty: DifficultyId;
  round: number;
  activeCharacter: CharacterId;
  phase: TurnPhase;
  shadowPos: number; // 0..maxShadow
  maxShadow: number;
  characters: Record<CharacterId, CharacterState>;
  // Crystals on board: true = still on field, false = placed in Herz des Waldes
  crystalsOnBoard: Record<'12' | '19' | '33', boolean>;
  crystalsCollectedOrder: Array<{ field: '12' | '19' | '33'; by: CharacterId }>;
  // Logs broken by Bear or Beaver
  brokenLogs: string[];
  // Shop items still available (each can only be bought once)
  shopAvailable: ItemId[];
  // Event deck & discard
  eventDeck: string[];
  eventDiscard: string[];
  // Movement roll for current turn
  moveRollRaw: number | null;
  moveRollTotal: number | null;
  moveOptions: MoveOption[];
  bonusMoveLabel: string | null;
  actionTakenThisTurn: boolean;
  // Interactive prompt/modal currently active
  prompt: PromptState | null;
  // Queued next phase after prompt finishes
  afterPromptPhase: TurnPhase | null;
  // Finale trials
  finale: FinaleState;
  // End state
  outcome: 'playing' | 'victory' | 'defeat_shadow' | 'defeat_hearts';
  // Event log
  log: LogEntry[];
}
