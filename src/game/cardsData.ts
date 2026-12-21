import { EventCard, GameState, ItemCard, ItemId, SecretGoal } from './types';

export const ITEM_CARDS: Record<ItemId, ItemCard> = {
  heiltrank: {
    id: 'heiltrank',
    name: 'Heiltrank',
    cost: 2,
    description: 'Heilt 1 Lebensherz. Du darfst maximal 3 Herzen haben.',
    image: './assets/cards/card_46.webp',
    timing: 'anytime',
  },
  zauberfeder: {
    id: 'zauberfeder',
    name: 'Zauberfeder',
    cost: 3,
    description: 'Wirf einen gerade gewürfelten Würfelwurf erneut. Das neue Ergebnis gilt.',
    image: './assets/cards/card_47.webp',
    timing: 'reroll',
  },
  mondlaterne: {
    id: 'mondlaterne',
    name: 'Mondlaterne',
    cost: 3,
    description: 'Verhindert einmal einen Effekt, der die Schattenhexe vorrücken lässt.',
    image: './assets/cards/card_48.webp',
    timing: 'witch',
  },
  kompass: {
    id: 'kompass',
    name: 'Goldener Kompass',
    cost: 4,
    description: 'Bewege dich bei deinem nächsten Zug zusätzlich 3 Felder.',
    image: './assets/cards/card_49.webp',
    timing: 'move_boost',
  },
  zauberpilz: {
    id: 'zauberpilz',
    name: 'Zauberpilz',
    cost: 2,
    description: 'Bewege dich sofort 2 Felder vor. Das Zielfeld wird ausgelöst.',
    image: './assets/cards/card_50.webp',
    timing: 'anytime',
  },
  schutzamulett: {
    id: 'schutzamulett',
    name: 'Schutzamulett',
    cost: 4,
    description: 'Verhindert einmal den Verlust eines Lebensherzens.',
    image: './assets/cards/card_51.webp',
    timing: 'damage',
  },
};

export const ITEM_ORDER: ItemId[] = [
  'heiltrank',
  'zauberfeder',
  'mondlaterne',
  'kompass',
  'zauberpilz',
  'schutzamulett',
];

export const EVENT_CARDS: EventCard[] = [
  {
    id: 'ev_02',
    page: 2,
    title: 'Das Licht der Feen',
    text: 'Stelle 1 verlorenes Lebensherz wieder her.',
    image: './assets/cards/card_02.webp',
    category: 'bonus',
  },
  {
    id: 'ev_03',
    page: 3,
    title: 'Die versteckten Truhen',
    text: 'Nimm 2 Waldmünzen aus dem Vorrat.',
    image: './assets/cards/card_03.webp',
    category: 'bonus',
  },
  {
    id: 'ev_04',
    page: 4,
    title: 'Der Feenstaub',
    text: 'Der aktive Spieler erhält 1 Stern.',
    image: './assets/cards/card_04.webp',
    category: 'bonus',
  },
  {
    id: 'ev_05',
    page: 5,
    title: 'Der Geheime Pfad',
    text: 'Bewege deine Figur sofort bis zu 3 Felder weiter.',
    image: './assets/cards/card_05.webp',
    category: 'movement',
  },
  {
    id: 'ev_06',
    page: 6,
    title: 'Der Lichtblick',
    text: 'Die Schattenhexe geht 1 Feld zurück.',
    image: './assets/cards/card_06.webp',
    category: 'bonus',
  },
  {
    id: 'ev_07',
    page: 7,
    title: 'Die Waldfreunde',
    text: 'Ein beliebiger Baumstamm wird durch einen Biber entfernt.',
    image: './assets/cards/card_07.webp',
    category: 'bonus',
  },
  {
    id: 'ev_08',
    page: 8,
    title: 'Die Dornenfalle',
    text: 'Verliere 1 Lebensherz. Der Bär darf den Schaden für die Figur abfangen, mit einem Kräftetest von 5.',
    image: './assets/cards/card_08.webp',
    category: 'danger',
  },
  {
    id: 'ev_09',
    page: 9,
    title: 'Die Schattenprüfung',
    text: 'Kraft- oder Geschicklichkeitstest gegen 6. Bei Misserfolg verliert die Figur 1 Herz.',
    image: './assets/cards/card_09.webp',
    category: 'danger',
  },
  {
    id: 'ev_10',
    page: 10,
    title: 'Dichter Nebel',
    text: 'Beim nächsten Zug zählt der Würfelwurf höchstens 3.',
    image: './assets/cards/card_10.webp',
    category: 'danger',
  },
  {
    id: 'ev_11',
    page: 11,
    title: 'Der Waldkobold',
    text: 'Gebt 1 Waldmünze ab. Wenn ihr keine habt, verliert ihr 1 Herz.',
    image: './assets/cards/card_11.webp',
    category: 'danger',
  },
  {
    id: 'ev_12',
    page: 12,
    title: 'Der Sturm',
    text: 'Rückt 2 Felder zurück. Das Zielfeld wird nicht ausgelöst.',
    image: './assets/cards/card_12.webp',
    category: 'movement',
  },
  {
    id: 'ev_13',
    page: 13,
    title: 'Der Schattenrabe',
    text: 'Die Schattenhexe rückt sofort 1 Feld vor.',
    image: './assets/cards/card_13.webp',
    category: 'danger',
  },
  {
    id: 'ev_14',
    page: 14,
    title: 'Das Waldrätsel 1',
    text: 'Von welchem Baum ist dieses Laubblatt? Richtige Antwort = 1 Stern.',
    image: './assets/cards/card_14.webp',
    category: 'riddle',
    riddleAnswer: 'Birke',
    riddleOptions: ['Birke', 'Eiche', 'Kastanie', 'Weide'],
    riddleReward: 'star',
  },
  {
    id: 'ev_15',
    page: 15,
    title: 'Das Waldrätsel 2',
    text: 'Von welchem Baum ist dieses Laubblatt? Richtige Antwort = 1 Waldmünze.',
    image: './assets/cards/card_15.webp',
    category: 'riddle',
    riddleAnswer: 'Ahorn',
    riddleOptions: ['Ahorn', 'Buche', 'Esche', 'Birke'],
    riddleReward: 'coin',
  },
  {
    id: 'ev_16',
    page: 16,
    title: 'Das Waldrätsel 3',
    text: 'Von welchem Baum ist dieses Laubblatt? Richtige Antwort = 1 Stern.',
    image: './assets/cards/card_16.webp',
    category: 'riddle',
    riddleAnswer: 'Esche',
    riddleOptions: ['Esche', 'Ahorn', 'Eiche', 'Buche'],
    riddleReward: 'star',
  },
  {
    id: 'ev_17',
    page: 17,
    title: 'Das Waldrätsel 4',
    text: 'Von welchem Baum ist dieses Laubblatt? Richtige Antwort = 1 Waldmünze.',
    image: './assets/cards/card_17.webp',
    category: 'riddle',
    riddleAnswer: 'Eiche',
    riddleOptions: ['Eiche', 'Buche', 'Birke', 'Kastanie'],
    riddleReward: 'coin',
  },
  {
    id: 'ev_18',
    page: 18,
    title: 'Das Waldrätsel 5',
    text: 'Von welchem Baum ist dieses Laubblatt? Richtige Antwort = 1 Stern.',
    image: './assets/cards/card_18.webp',
    category: 'riddle',
    riddleAnswer: 'Buche',
    riddleOptions: ['Buche', 'Ahorn', 'Esche', 'Eiche'],
    riddleReward: 'star',
  },
  {
    id: 'ev_19',
    page: 19,
    title: 'Das Waldrätsel 6',
    text: 'Von welchem Baum ist dieses Laubblatt? Richtige Antwort = 1 Waldmünze.',
    image: './assets/cards/card_19.webp',
    category: 'riddle',
    riddleAnswer: 'Kastanie',
    riddleOptions: ['Kastanie', 'Birke', 'Eiche', 'Buche'],
    riddleReward: 'coin',
  },
  {
    id: 'ev_20',
    page: 20,
    title: 'Der gesellige Fuchs',
    text: 'Erzähle in 30 Sekunden eine Geschichte über den Wald. Schaffst du es, erhältst du 1 Stern.',
    image: './assets/cards/card_20.webp',
    category: 'creature',
  },
  {
    id: 'ev_21',
    page: 21,
    title: 'Die alte Eule',
    text: 'Nenne ein Tier, das Winterschlaf hält und eines, das nachts wach ist. Schaffst du es, erhältst du 1 Stern.',
    image: './assets/cards/card_21.webp',
    category: 'creature',
  },
  {
    id: 'ev_22',
    page: 22,
    title: 'Der Waldtroll',
    text: 'Bestehe einen Test gegen 6. Bei Erfolg: 1 Stern, sonst nichts.',
    image: './assets/cards/card_22.webp',
    category: 'creature',
  },
  {
    id: 'ev_23',
    page: 23,
    title: 'Die Kristallfee',
    text: 'Nenne innerhalb von 10 Sekunden drei magische Dinge. Bei Erfolg: 1 Stern.',
    image: './assets/cards/card_23.webp',
    category: 'creature',
  },
  {
    id: 'ev_24',
    page: 24,
    title: 'Der verlorene Zwerg',
    text: 'Gib 1 Waldmünze ab, um dem Zwerg zu helfen. Er schenkt dem aktiven Spieler 2 Sterne als Dank.',
    image: './assets/cards/card_24.webp',
    category: 'trade',
  },
  {
    id: 'ev_25',
    page: 25,
    title: 'Der Traumdrache',
    text: 'Würfle 4 oder höher. Bei Erfolg: 1 Stern. Bei Misserfolg: keine Folge.',
    image: './assets/cards/card_25.webp',
    category: 'creature',
  },
  {
    id: 'ev_26',
    page: 26,
    title: 'Der Giftpilz',
    text: 'Du hast versehentlich einen Giftpilz gegessen. Du verlierst 1 Stern, weil deine Sinne beeinträchtigt sind.',
    image: './assets/cards/card_26.webp',
    category: 'danger',
  },
  {
    id: 'ev_27',
    page: 27,
    title: 'Der Kristallfisch',
    text: 'Du darfst eine beliebige Ressource gegen eine andere Ressource tauschen. Aber keine Kristalle!',
    image: './assets/cards/card_27.webp',
    category: 'trade',
  },
  {
    id: 'ev_28',
    page: 28,
    title: 'Die Moorkröte',
    text: 'Du darfst eine beliebige Ressource mit der anderen Figur tauschen.',
    image: './assets/cards/card_28.webp',
    category: 'trade',
  },
  {
    id: 'ev_29',
    page: 29,
    title: 'Der Einkäufer',
    text: 'Du bekommst eine beliebige Karte vom Waldhändler geschenkt, weil du ein treuer Kunde bist.',
    image: './assets/cards/card_29.webp',
    category: 'bonus',
  },
  {
    id: 'ev_30',
    page: 30,
    title: 'Der Hase',
    text: 'Du musst einen Geschicklichkeitstest gegen 5 absolvieren. Bei Erfolg: 1 Münze oder 1 Stern. Bei Misserfolg: 1 Herz verlieren.',
    image: './assets/cards/card_30.webp',
    category: 'creature',
  },
  {
    id: 'ev_31',
    page: 31,
    title: 'Der Bär',
    text: 'Du musst einen Kräftetest gegen 5 absolvieren. Bei Erfolg: 1 Münze oder 1 Stern. Bei Misserfolg: 1 Herz verlieren.',
    image: './assets/cards/card_31.webp',
    category: 'creature',
  },
];

export const EVENT_CARDS_BY_ID: Record<string, EventCard> = Object.fromEntries(
  EVENT_CARDS.map((c) => [c.id, c])
);

export const SECRET_GOALS: SecretGoal[] = [
  {
    id: 'goal_muenzensammler',
    page: 33,
    title: 'Münzensammler',
    description: 'Beende das Spiel mit mind. 4 Waldmünzen im gemeinsamen Vorrat.',
    image: './assets/cards/card_33.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_bestimmungsprofi',
    page: 34,
    title: 'Bestimmungsprofi',
    description: 'Bestimme während der Partie mind. 2 Baumarten (Ereigniskarten).',
    image: './assets/cards/card_34.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_guter_freund',
    page: 35,
    title: 'Guter Freund',
    description: 'Hilf der anderen Figur mind. 2-mal mit der Aktion „Helfen“.',
    image: './assets/cards/card_35.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_schattenjaeger',
    page: 36,
    title: 'Schattenjäger',
    description: 'Bestehe mind. 2 Gefahren- oder Kampfprüfungen.',
    image: './assets/cards/card_36.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_pfadfinder',
    page: 37,
    title: 'Pfadfinder',
    description: 'Betrete mind. 3 verschiedene Regionen.',
    image: './assets/cards/card_37.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_amor',
    page: 38,
    title: 'Amor',
    description: 'Beende das Spiel mit mind. 2 Lebensherzen auf dieser Figur.',
    image: './assets/cards/card_38.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_haendler',
    page: 39,
    title: 'Händler',
    description: 'Kaufe während der Partie mind. 2 Gegenstände.',
    image: './assets/cards/card_39.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_kristallwaechter',
    page: 40,
    title: 'Kristallwächter',
    description: 'Sei an mind. einer erfolgreichen Kristallprüfung beteiligt.',
    image: './assets/cards/card_40.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_entdecker',
    page: 41,
    title: 'Entdecker',
    description: 'Betrete den Drachenberg und das Schattenmoor.',
    image: './assets/cards/card_41.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_goennibert',
    page: 42,
    title: 'Gönnibert',
    description: 'Gib während der Partie mind. 2 Waldmünzen für Hilfe oder Gegenstände aus.',
    image: './assets/cards/card_42.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_waldkenner',
    page: 43,
    title: 'Waldkenner',
    description: 'Bestimme einen Baum und bestehe eine Prüfung.',
    image: './assets/cards/card_43.webp',
    rewardStars: 3,
  },
  {
    id: 'goal_glueckspilz',
    page: 44,
    title: 'Glückspilz',
    description: 'Würfle in einem eigenen Zug eine 6.',
    image: './assets/cards/card_44.webp',
    rewardStars: 3,
  },
];

export const SECRET_GOALS_BY_ID: Record<string, SecretGoal> = Object.fromEntries(
  SECRET_GOALS.map((g) => [g.id, g])
);

export function evaluatePlayerSecretGoal(
  state: GameState,
  playerId: string
): { fulfilled: boolean; progressText: string } {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return { fulfilled: false, progressText: '' };
  const teamChar = state.characters[player.team];
  const totalCoins = state.characters.bear.coins + state.characters.hare.coins;
  switch (player.secretGoalId) {
    case 'goal_muenzensammler':
      return {
        fulfilled: totalCoins >= 4,
        progressText: `${totalCoins} / 4 Waldmünzen im Vorrat`,
      };
    case 'goal_bestimmungsprofi':
      return {
        fulfilled: player.treesIdentified >= 2,
        progressText: `${player.treesIdentified} / 2 Baumarten bestimmt`,
      };
    case 'goal_guter_freund':
      return {
        fulfilled: player.helpActionsUsed >= 2,
        progressText: `${player.helpActionsUsed} / 2-mal geholfen`,
      };
    case 'goal_schattenjaeger':
      return {
        fulfilled: player.dangerTestsPassed >= 2,
        progressText: `${player.dangerTestsPassed} / 2 Gefahrenprüfungen bestanden`,
      };
    case 'goal_pfadfinder':
      return {
        fulfilled: player.regionsVisited.length >= 3,
        progressText: `${player.regionsVisited.length} / 3 Regionen betreten`,
      };
    case 'goal_amor':
      return {
        fulfilled: teamChar.hearts >= 2,
        progressText: `${teamChar.hearts} / 2 Lebensherzen (${teamChar.name})`,
      };
    case 'goal_haendler':
      return {
        fulfilled: player.itemsBought >= 2,
        progressText: `${player.itemsBought} / 2 Gegenstände gekauft`,
      };
    case 'goal_kristallwaechter':
      return {
        fulfilled: player.crystalsCollected >= 1,
        progressText: `${player.crystalsCollected} / 1 Kristallprüfung bestanden`,
      };
    case 'goal_entdecker': {
      const hasDrachen = player.regionsVisited.includes('drachenberg');
      const hasMoor = player.regionsVisited.includes('schattenmoor');
      return {
        fulfilled: hasDrachen && hasMoor,
        progressText: `Drachenberg: ${hasDrachen ? '✓' : '✗'} · Schattenmoor: ${hasMoor ? '✓' : '✗'}`,
      };
    }
    case 'goal_goennibert':
      return {
        fulfilled: player.coinsSpentOnHelpOrItems >= 2,
        progressText: `${player.coinsSpentOnHelpOrItems} / 2 Waldmünzen ausgegeben`,
      };
    case 'goal_waldkenner':
      return {
        fulfilled: player.treesIdentified >= 1 && player.testsPassed >= 1,
        progressText: `Bäume: ${player.treesIdentified}/1 · Prüfungen: ${player.testsPassed}/1`,
      };
    case 'goal_glueckspilz':
      return {
        fulfilled: player.rolledSix,
        progressText: player.rolledSix ? '6 gewürfelt ✓' : 'Noch keine 6 gewürfelt',
      };
    default:
      return { fulfilled: false, progressText: '' };
  }
}

export const HIBERNATION_ANIMALS = [
  'igel',
  'murmeltier',
  'siebenschläfer',
  'siebenschlaefer',
  'fledermaus',
  'haselmaus',
  'feldhamster',
  'hamster',
  'ziesel',
  'gartenschläfer',
  'gartenschlaefer',
  'baumschläfer',
  'bär',
  'baer',
  'braunbär',
  'braunbaer',
  'dachs',
  'eichhörnchen',
  'eichhoernchen',
  'frosch',
  'kröte',
  'kroete',
  'schildkröte',
  'schildkroete',
  'eidechse',
  'schlange',
];

export const NOCTURNAL_ANIMALS = [
  'eule',
  'uhu',
  'kauz',
  'waldkauz',
  'schleiereule',
  'fledermaus',
  'fuchs',
  'dachs',
  'marder',
  'steinmarder',
  'waschbär',
  'waschbaer',
  'igel',
  'wolf',
  'glühwürmchen',
  'gluehwuermchen',
  'nachtfalter',
  'motte',
  'katze',
  'wildkatze',
  'luchs',
  'maulwurf',
  'kröte',
  'kroete',
  'hamster',
  'siebenschläfer',
  'siebenschlaefer',
  'ratte',
  'maus',
  'spitzmaus',
  'biber',
  'otter',
  'fischotter',
  'wildschwein',
];

export function validateOwlAnswer(hibernationInput: string, nocturnalInput: string): boolean {
  const h = hibernationInput.trim().toLowerCase();
  const n = nocturnalInput.trim().toLowerCase();
  if (!h || !n) return false;
  const hOk = HIBERNATION_ANIMALS.some((a) => h.includes(a));
  const nOk = NOCTURNAL_ANIMALS.some((a) => n.includes(a));
  return hOk && nOk;
}
