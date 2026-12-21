export interface BoardHighlight {
  x: number;
  y: number;
  label: string;
  color?: 'gold' | 'crystal' | 'witch' | 'emerald';
}

export interface SetupStep {
  id: string;
  stepNumber: number;
  title: string;
  shortTask: string;
  details: string[];
  tip?: string;
  visualType: 'board' | 'vorrat' | 'shop' | 'cards' | 'secrets';
  boardHighlights?: BoardHighlight[];
  cardImages?: Array<{ src: string; caption: string }>;
}

export interface FieldLookupItem {
  id: string;
  emoji: string;
  name: string;
  summary: string;
  ruleText: string;
  bearNote?: string;
  hareNote?: string;
}

export interface ActionLookupItem {
  id: string;
  emoji: string;
  name: string;
  when: string;
  ruleText: string;
}

export const SETUP_STEPS: SetupStep[] = [
  {
    id: 'setup_board',
    stepNumber: 1,
    title: 'Spielplan & Würfel bereitlegen',
    shortTask: 'Legt den Spielplan in die Mitte des Tisches und den Würfel aufs Feld „Würfel“.',
    details: [
      'Breitet den großen Spielplan gut erreichbar für alle in der Tischmitte aus.',
      'Legt den Vorratsplan daneben und stellt den sechsseitigen Würfel auf das Feld „Würfel“.',
    ],
    tip: 'Tipp: Lasst am Rand etwas Platz für eure Charakterkarten, Waldmünzen und den Laden des Waldhändlers.',
    visualType: 'board',
    boardHighlights: [
      { x: 49.4, y: 44.5, label: 'Das Herz des Waldes', color: 'witch' },
    ],
  },
  {
    id: 'setup_figures',
    stepNumber: 2,
    title: 'Bär & Hase auf „Zuhause“ stellen',
    shortTask: 'Stellt beide Spielfiguren auf das Baumhaus „Zuhause“ im Flüsterwald.',
    details: [
      'Sucht oben links im Flüsterwald das Baumhaus „Zuhause“.',
      'Stellt sowohl die Bären-Figur als auch die Hasen-Figur gemeinsam dort ab.',
    ],
    tip: 'Im gesamten Spiel dürfen Bär und Hase sich jederzeit ein Spielfeld teilen!',
    visualType: 'board',
    boardHighlights: [{ x: 11.4, y: 22.8, label: 'Zuhause', color: 'gold' }],
  },
  {
    id: 'setup_shop',
    stepNumber: 3,
    title: 'Den Laden des Waldhändlers aufbauen',
    shortTask: 'Legt den Kartenablageplatz neben den Waldhändler und legt alle 6 Wald-Gegenstandskarten offen aus.',
    details: [
      'Legt die Kartenablage („Ausverkauft“-Tafel) in die Nähe des Waldhändlers oben rechts am Pilzdorf.',
      'Legt alle 6 Wald-Gegenstandskarten offen auf die 6 Felder: Heiltrank (2), Zauberfeder (3), Mondlaterne (3), Goldener Kompass (4), Zauberpilz (2) und Schutzamulett (4).',
    ],
    tip: 'Jeder Gegenstand existiert im gesamten Spiel nur genau einmal! Ist er gekauft, bleibt der Platz ausverkauft.',
    visualType: 'shop',
  },
  {
    id: 'setup_crystals',
    stepNumber: 4,
    title: 'Die 3 Mondkristalle verstecken',
    shortTask: 'Legt je 1 Mondkristall auf Feld 12, Feld 19 und Feld 33.',
    details: [
      '1. Mondkristall → Feld 12 (im Pilzdorf, oben rechts).',
      '2. Mondkristall → Feld 19 (am Kristallsee, rechts unten).',
      '3. Mondkristall → Feld 33 (im Schattenmoor, links unten).',
    ],
    tip: 'Erst wenn alle 3 Mondkristalle geborgen und ins Herz des Waldes gelegt wurden, könnt ihr das Finale starten!',
    visualType: 'board',
    boardHighlights: [
      { x: 75.5, y: 18.2, label: 'Feld 12', color: 'crystal' },
      { x: 91.4, y: 69.2, label: 'Feld 19', color: 'crystal' },
      { x: 16.6, y: 76.2, label: 'Feld 33', color: 'crystal' },
    ],
  },
  {
    id: 'setup_events',
    stepNumber: 5,
    title: 'Ereigniskarten mischen & stapeln',
    shortTask: 'Mischt alle 30 Ereigniskarten und legt sie als 3 verdeckte Stapel auf das Feld „Ereigniskarten“.',
    details: [
      'Nehmt alle 30 dunkelblauen Ereigniskarten (Rückseite: Bär & Hase mit „Ereignis“).',
      'Mischt sie gut durch und verteilt sie verdeckt auf die 3 Ereignis-Stapelfelder.',
    ],
    tip: 'Zieht ihr später eine Ereigniskarte, dürft ihr frei von einem der 3 Stapel ziehen. Danach kommt sie auf den Ablagestapel.',
    visualType: 'cards',
    cardImages: [
      { src: './assets/cards/card_01.webp', caption: 'Ereigniskarten (30× verdeckt in 3 Stapeln)' },
      { src: './assets/vorrat.webp', caption: 'Vorratsplan für Stapel, Münzen, Sterne & Herzen' },
    ],
  },
  {
    id: 'setup_teams',
    stepNumber: 6,
    title: 'Teams bilden, Charakterkarten & Herzen',
    shortTask: 'Teilt euch in das Bären-Team und das Hasen-Team auf und legt je 3 Herzen auf die Charakterkarten.',
    details: [
      'Gebt dem Bären-Team die Charakterkarte „Der Bär“ und dem Hasen-Team „Der Hase“.',
      'Jeder Spieler erhält zusätzlich eine Übersichtskarte als Spickzettel für den Zugablauf.',
      'Legt auf die 3 Herzfelder jeder Charakterkarte jeweils 3 Lebensherzen.',
    ],
    tip: 'Verliert eine Figur im Spiel ein Herz, legt es einfach zurück auf das Vorratsfeld „Herzen“.',
    visualType: 'cards',
    cardImages: [
      { src: './assets/cards/card_53.webp', caption: 'Der Bär (3 Herzen · Kraft +2)' },
      { src: './assets/cards/card_55.webp', caption: 'Der Hase (3 Herzen · Geschick +2)' },
      { src: './assets/cards/card_57.webp', caption: 'Übersichtskarte (1× pro Spieler)' },
    ],
  },
  {
    id: 'setup_witch',
    stepNumber: 7,
    title: 'Schattenmarker auf Feld 0 setzen',
    shortTask: 'Legt den Schattenmarker oben am Spielplan auf Feld 0 bei der Schattenhexe.',
    details: [
      'Findet die dunkle Zahlenleiste 0 bis 8 oben in der Mitte des Spielplans („Die Schattenhexe“).',
      'Stellt den Schattenmarker genau auf die 0.',
    ],
    tip: 'Am Ende jeder vollen Runde (nachdem Bär UND Hase gezogen sind) rückt der Marker 1 Feld weiter. Erreicht er Feld 8, gewinnt die Dunkelheit!',
    visualType: 'board',
    boardHighlights: [
      { x: 28.2, y: 9.2, label: 'Start: Feld 0', color: 'witch' },
      { x: 69.1, y: 9.2, label: 'Feld 8 = Niederlage', color: 'gold' },
    ],
  },
  {
    id: 'setup_secrets',
    stepNumber: 8,
    title: 'Geheimziele („Mein Geheimnis“) austeilen',
    shortTask: 'Mischt alle „Mein Geheimnis“-Karten und gebt jedem Spieler 1 Karte verdeckt.',
    details: [
      'Jeder Spieler schaut sich sein eigenes Geheimziel heimlich an und legt es verdeckt vor sich ab.',
      'Verratet euer Ziel nicht! Erfüllt ihr es und rettet gemeinsam den Wald, bringt es am Ende +3 Bonus-Sterne.',
    ],
    tip: 'Ihr gewinnt oder verliert als Team – aber wer am Ende die meisten persönlichen Sterne hat, wird „Hüter des Zauberwaldes“!',
    visualType: 'secrets',
    cardImages: [
      { src: './assets/cards/card_32.webp', caption: '„Mein Geheimnis“ – 1 verdeckte Karte pro Spieler' },
    ],
  },
  {
    id: 'setup_resources',
    stepNumber: 9,
    title: 'Start-Waldmünzen & Sternen-Vorrat',
    shortTask: 'Jedes Team erhält 2 Waldmünzen; die übrigen Münzen & alle Sterne kommen in den Vorrat.',
    details: [
      'Gebt dem Bären-Team 2 Waldmünzen und dem Hasen-Team 2 Waldmünzen (Waldmünzen gehören immer dem jeweiligen Team!).',
      'Legt alle restlichen Waldmünzen auf das Vorratsfeld „Waldmünzen“.',
      'Legt alle Sterne als Vorrat auf das Feld „Sterne“ (Sterne werden persönlich pro Spieler gesammelt!).',
    ],
    tip: 'Alles aufgebaut! Jetzt seid ihr bereit für eure geführten ersten Runden am Tisch.',
    visualType: 'cards',
    cardImages: [
      { src: './assets/vorrat.webp', caption: 'Vorratsfelder für Waldmünzen, Sterne & Herzen' },
    ],
  },
];

export const FIELD_LOOKUP: FieldLookupItem[] = [
  {
    id: 'stay',
    emoji: '⏸️',
    name: 'Stehen geblieben',
    summary: 'Kein Feldeffekt',
    ruleText:
      'Ein Feld wird nur beim Betreten ausgelöst! Wenn eure Figur stehen geblieben ist, passiert jetzt nichts – ihr geht direkt zu Schritt 3 (Aktion wählen).',
  },
  {
    id: 'stein',
    emoji: '🪨',
    name: 'Stein',
    summary: 'Nichts passiert',
    ruleText:
      'Ein ruhiger Wegstein im Wald – hier passiert nichts. Geht direkt weiter zu Schritt 3 und wählt eure Aktion!',
  },
  {
    id: 'ereignis',
    emoji: '✨',
    name: 'Ereignis (Goldener Stern)',
    summary: '1 Ereigniskarte ziehen',
    ruleText:
      'Zieht die oberste Karte von einem der 3 Ereignis-Stapel, lest sie laut vor und führt den Effekt sofort aus. Danach kommt die Karte auf den Ablagestapel. Widerspricht eine Karte einer Grundregel, gilt immer die Karte!',
  },
  {
    id: 'schatzkiste',
    emoji: '🧰',
    name: 'Schatzkiste',
    summary: '+1 Waldmünze',
    ruleText:
      'Nehmt 1 Waldmünze aus dem Vorrat und legt sie zum Team-Vorrat der aktiven Figur.',
  },
  {
    id: 'schattengefahr',
    emoji: '🌑',
    name: 'Schattengefahr (Dunkler Stern)',
    summary: 'Test gegen 6 (sonst −1 Herz)',
    ruleText:
      'Würfelt 1W6 und addiert euren Kraft- oder Geschick-Bonus. Bei 6 oder höher habt ihr bestanden! Bei weniger als 6 verliert eure Figur 1 Lebensherz (legt es von der Charakterkarte zurück aufs Feld „Herzen“).',
    bearNote: 'Der Bär wählt Kraft (+2) → ihr braucht also nur eine 4, 5 oder 6! Bei Misserfolg darf der Bär 1× pro Runde wiederholen.',
    hareNote: 'Der Hase wählt Geschick (+2) → ihr braucht also nur eine 4, 5 oder 6! Bei Misserfolg darf der Hase 1× pro Runde wiederholen.',
  },
  {
    id: 'zaubertrank',
    emoji: '🧪',
    name: 'Zaubertrank (Flasche)',
    summary: '+1 Stern ODER Schattenmarker −1',
    ruleText:
      'Wählt eine von zwei Belohnungen: Entweder nimmt der aktive Spieler 1 Stern aus dem Vorrat ODER ihr setzt den Schattenmarker oben am Spielplan 1 Feld zurück (z. B. von 2 auf 1).',
  },
  {
    id: 'kristall',
    emoji: '💎',
    name: 'Mondkristall (Feld 12, 19 oder 33)',
    summary: 'Test gegen 6 → Kristall bergen + 2 Sterne!',
    ruleText:
      'Liegt der Mondkristall noch auf diesem Feld, führt einen Kraft- oder Geschicklichkeitstest gegen 6 aus. Bei Erfolg legt ihr den Kristall in die Mitte (Herz des Waldes) auf eines der 3 Bilder, und der aktive Spieler erhält 2 Sterne! Bei Misserfolg bleibt der Kristall einfach liegen.',
    bearNote: 'Mit Bärs +2 Kraft reicht eine gewürfelte 4–6 (inkl. 1× Wiederholung pro Runde)!',
    hareNote: 'Mit Hasens +2 Geschick reicht eine gewürfelte 4–6 (inkl. 1× Wiederholung pro Runde)!',
  },
  {
    id: 'herzfeld',
    emoji: '❤️',
    name: 'Herzfeld (Feld 37)',
    summary: '+1 Lebensherz (max. 3)',
    ruleText:
      'Nehmt 1 verlorenes Lebensherz aus dem Vorrat zurück auf die Charakterkarte (maximal 3 Herzen).',
  },
];

export const ACTION_LOOKUP: ActionLookupItem[] = [
  {
    id: 'suchen',
    emoji: '🔍',
    name: 'Suchen',
    when: 'Überall möglich',
    ruleText:
      'Würfelt mit dem Würfel (ohne Bonus). Zeigt der Würfel eine 4, 5 oder 6, nehmt ihr 1 Waldmünze aus dem Vorrat für euer Team!',
  },
  {
    id: 'ausruhen',
    emoji: '💚',
    name: 'Ausruhen',
    when: 'Wenn mindestens 1 Herz fehlt',
    ruleText:
      'Stellt 1 verlorenes Lebensherz auf eurer Charakterkarte wieder her (ihr dürft maximal 3 Herzen haben).',
  },
  {
    id: 'handeln',
    emoji: '🛒',
    name: 'Handeln',
    when: 'Nur im Pilzdorf (Felder 10–14)',
    ruleText:
      'Bezahlt die auf einer Wald-Gegenstandskarte abgebildeten Waldmünzen in den Vorrat und nehmt die Karte an euch. Sie muss nicht sofort benutzt werden – nach Gebrauch kommt sie auf den Ablagestapel.',
  },
  {
    id: 'helfen',
    emoji: '🤝',
    name: 'Helfen',
    when: 'Nur wenn Bär & Hase am selben Ort stehen',
    ruleText:
      'Gebt der anderen Figur 1 Waldmünze aus eurem Team-Vorrat ODER heilt 1 verlorenes Lebensherz der anderen Figur!',
  },
  {
    id: 'erkunden',
    emoji: '🧭',
    name: 'Erkunden',
    when: 'Überall möglich',
    ruleText:
      'Zieht eine Ereigniskarte und führt sie aus! Besonderheit beim Erkunden: Begegnet ihr einem Waldbewohner oder einem Waldrätsel, darf auch ein anderer Spieler die Antwort oder den Test übernehmen.',
  },
];
