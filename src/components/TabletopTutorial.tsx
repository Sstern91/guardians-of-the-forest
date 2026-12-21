import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Dices,
  HelpCircle,
  Home,
  Play,
  ShieldAlert,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { ITEM_CARDS, ITEM_ORDER } from '../game/cardsData';
import {
  ACTION_LOOKUP,
  FIELD_LOOKUP,
  SETUP_STEPS,
  SetupStep,
} from '../game/tutorialData';

interface TabletopTutorialProps {
  onExit: () => void;
  onStartSolo: () => void;
}

type TutorialStage =
  | 'welcome'
  | 'setup'
  | 'round_bear'
  | 'round_hare'
  | 'round_witch'
  | 'finale_guide';

export const TabletopTutorial: React.FC<TabletopTutorialProps> = ({
  onExit,
  onStartSolo,
}) => {
  const [stage, setStage] = useState<TutorialStage>('welcome');
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [setupIndex, setSetupIndex] = useState<number>(0);
  const [roundNum, setRoundNum] = useState<number>(1);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
  const [showCheatSheet, setShowCheatSheet] = useState<boolean>(false);
  const [cheatTab, setCheatTab] = useState<'fields' | 'actions' | 'items' | 'special'>('fields');

  const bearPlayers = Math.ceil(playerCount / 2);
  const harePlayers = Math.floor(playerCount / 2);

  const goTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterTurn = (nextStage: 'round_bear' | 'round_hare' | 'round_witch', nextRound?: number) => {
    if (nextRound !== undefined) setRoundNum(nextRound);
    setSelectedFieldId(null);
    setSelectedActionId(null);
    setStage(nextStage);
    goTop();
  };

  const renderBoardVisual = (step: SetupStep) => {
    return (
      <div className="tut-board-wrap">
        <img
          src="./assets/spielplan.webp"
          alt="Spielplan Guardians of the Forest"
          className="tut-board-img"
        />
        {(step.boardHighlights || []).map((hl, i) => (
          <div
            key={i}
            className={`tut-pin ${hl.color || 'gold'}`}
            style={{ left: `${hl.x}%`, top: `${hl.y}%` }}
          >
            <span className="tut-pin-dot" />
            <span className="tut-pin-label">{hl.label}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderSetupVisual = (step: SetupStep) => {
    if (step.visualType === 'board') {
      return renderBoardVisual(step);
    }
    if (step.visualType === 'shop') {
      return (
        <div className="tut-shop-mini">
          {ITEM_ORDER.map((id) => {
            const item = ITEM_CARDS[id];
            return (
              <div key={id} className="tut-shop-mini-item">
                <img src={item.image} alt={item.name} />
                <span>
                  {item.name} ({item.cost} 🪙)
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return (
      <div className="tut-cards-row">
        {(step.cardImages || []).map((c, idx) => (
          <div key={idx} className="tut-card-sample">
            <img src={c.src} alt={c.caption} />
            <span>{c.caption}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderTurnGuide = (character: 'bear' | 'hare') => {
    const isBear = character === 'bear';
    const selectedField = FIELD_LOOKUP.find((f) => f.id === selectedFieldId) || null;
    const selectedAction = ACTION_LOOKUP.find((a) => a.id === selectedActionId) || null;

    return (
      <div className="tut-card">
        <div className="tut-turn-header">
          <img
            src={isBear ? './assets/token_bear.webp' : './assets/token_hare.webp'}
            alt={isBear ? 'Der Bär' : 'Der Hase'}
            className={`tut-hero-avatar ${isBear ? 'bear' : 'hare'}`}
          />
          <div>
            <span className="tut-eyebrow">
              Runde {roundNum} · {isBear ? 'Zug 1 von 2' : 'Zug 2 von 2'}
            </span>
            <h2>{isBear ? 'Das Bären-Team ist am Zug!' : 'Das Hasen-Team ist am Zug!'}</h2>
            <p className="tut-lead-small">
              {playerCount === 2
                ? isBear
                  ? 'Der Bären-Spieler führt jetzt alle Schritte auf dem Spielbrett aus.'
                  : 'Der Hasen-Spieler führt jetzt alle Schritte auf dem Spielbrett aus.'
                : isBear
                  ? `Euer Bären-Team (${bearPlayers} Spieler) entscheidet gemeinsam, wer würfelt und handelt.`
                  : `Euer Hasen-Team (${harePlayers} Spieler) entscheidet gemeinsam, wer würfelt und handelt.`}
            </p>
          </div>
        </div>

        {/* Special character reminder */}
        <div className={`tut-callout ${isBear ? 'gold' : 'emerald'}`}>
          <strong>
            {isBear ? '🐻 Bären-Fähigkeiten im Blick:' : '🐰 Hasen-Fähigkeiten im Blick:'}
          </strong>
          <ul>
            {isBear ? (
              <>
                <li>
                  <strong>Kraft +2</strong> bei jedem Kräftetest (+ 1× pro Runde misslungenen
                  Kräftetest wiederholen).
                </li>
                <li>
                  <strong>Baumstämme:</strong> Läuft der Bär über einen Baumstamm (z. B. zwischen
                  Feld 9 &amp; 10), ist der Stamm dauerhaft aus dem Weg – danach kann auch der Hase
                  durch!
                </li>
              </>
            ) : (
              <>
                <li>
                  <strong>Geschick +2</strong> bei jedem Geschicklichkeitstest (+ 1× pro Runde
                  misslungenen Test wiederholen).
                </li>
                <li>
                  <strong>Flink &amp; schnell:</strong> Der Hase kann <strong>Abkürzungen</strong>{' '}
                  rund um und durch das Herz des Waldes nehmen – aber er darf{' '}
                  <strong>keinen blockierten Baumstamm</strong> überqueren, solange der Bär ihn
                  nicht weggeräumt hat!
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Step 1: Roll & Move */}
        <div className="tut-step-block">
          <div className="tut-step-badge">1</div>
          <div className="tut-step-body">
            <h3>Würfeln &amp; Figur ziehen</h3>
            <p>
              Würfelt mit eurem echten Würfel und zieht{' '}
              <strong>{isBear ? 'den Bären' : 'den Hasen'}</strong> bis zu so viele Felder vorwärts
              {roundNum === 1 ? ' (startend bei „Zuhause“ in Pfeilrichtung zu Feld 1, 2, 3 …)' : ''}.
            </p>
            <p className="tut-muted">
              Ihr dürft jederzeit <strong>früher anhalten</strong> oder sogar stehen bleiben. Bär
              und Hase dürfen sich ein Feld teilen.
            </p>
          </div>
        </div>

        {/* Step 2: Interactive Destination Field Lookup */}
        <div className="tut-step-block">
          <div className="tut-step-badge">2</div>
          <div className="tut-step-body">
            <h3>Zielfeld ausführen – worauf seid ihr gelandet?</h3>
            <p className="tut-muted" style={{ marginBottom: 10 }}>
              Tippt das Symbol eures Zielfelds an, um genau zu sehen, was auf dem Tisch passiert:
            </p>
            <div className="tut-pill-grid">
              {FIELD_LOOKUP.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`tut-select-pill ${selectedFieldId === f.id ? 'active' : ''}`}
                  onClick={() => setSelectedFieldId(f.id)}
                >
                  <span>{f.emoji}</span>
                  <span>{f.name}</span>
                </button>
              ))}
            </div>

            {selectedField && (
              <div className="tut-explain-box">
                <strong>
                  {selectedField.emoji} {selectedField.name}: {selectedField.summary}
                </strong>
                <p>{selectedField.ruleText}</p>
                {isBear && selectedField.bearNote && (
                  <p className="tut-hero-note">🐻 {selectedField.bearNote}</p>
                )}
                {!isBear && selectedField.hareNote && (
                  <p className="tut-hero-note">🐰 {selectedField.hareNote}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Interactive Action Lookup */}
        <div className="tut-step-block">
          <div className="tut-step-badge">3</div>
          <div className="tut-step-body">
            <h3>Genau 1 Aktion ausführen</h3>
            <p className="tut-muted" style={{ marginBottom: 10 }}>
              Wählt auf dem Tisch eine dieser 5 Aktionen (antippen für die Regel):
            </p>
            <div className="tut-pill-grid">
              {ACTION_LOOKUP.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`tut-select-pill ${selectedActionId === a.id ? 'active' : ''}`}
                  onClick={() => setSelectedActionId(a.id)}
                >
                  <span>{a.emoji}</span>
                  <span>{a.name}</span>
                </button>
              ))}
            </div>

            {selectedAction && (
              <div className="tut-explain-box">
                <strong>
                  {selectedAction.emoji} {selectedAction.name}{' '}
                  <small style={{ color: 'var(--emerald)', fontWeight: 500 }}>
                    ({selectedAction.when})
                  </small>
                </strong>
                <p>{selectedAction.ruleText}</p>
              </div>
            )}
          </div>
        </div>

        {/* Step 4: Items */}
        <div className="tut-step-block">
          <div className="tut-step-badge">4</div>
          <div className="tut-step-body">
            <h3>Optional: Wald-Gegenstandskarten einsetzen</h3>
            <p className="tut-muted">
              Habt ihr schon Gegenstände beim Waldhändler gekauft? Ihr dürft beliebig viele passende
              Gegenstände einsetzen und legt sie danach auf den Ablagestapel.
            </p>
          </div>
        </div>

        <div className="tut-footer-nav">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              if (isBear && roundNum === 1) {
                setSetupIndex(SETUP_STEPS.length - 1);
                setStage('setup');
                goTop();
              } else if (isBear && roundNum > 1) {
                enterTurn('round_witch', roundNum - 1);
              } else {
                enterTurn('round_bear');
              }
            }}
          >
            <ArrowLeft size={16} /> Zurück
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (isBear) {
                enterTurn('round_hare');
              } else {
                enterTurn('round_witch');
              }
            }}
          >
            {isBear ? 'Weiter zum Hasen-Team' : 'Runde beenden → Schattenhexe'}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  };

  const progressPhase =
    stage === 'welcome'
      ? 0
      : stage === 'setup'
        ? 1
        : roundNum === 1 && (stage === 'round_bear' || stage === 'round_hare' || stage === 'round_witch')
          ? 2
          : stage === 'finale_guide'
            ? 4
            : 3;

  return (
    <div className="tut-shell">
      {/* Sticky Top Bar */}
      <header className="tut-topbar">
        <button type="button" className="icon-btn" onClick={onExit}>
          <Home size={15} /> Start
        </button>

        <div className="tut-topbar-title">
          <BookOpen size={16} color="var(--gold)" />
          <span>Brettspiel-Tutorial</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={() => setShowCheatSheet(true)}
        >
          <HelpCircle size={15} /> Spickzettel
        </button>
      </header>

      {/* Visual Stepper */}
      <nav className="tut-stepper" aria-label="Tutorial-Fortschritt">
        {[
          { label: 'Start', onClick: () => setStage('welcome') },
          {
            label: 'Aufbau',
            onClick: () => {
              setStage('setup');
              goTop();
            },
          },
          { label: 'Runde 1', onClick: () => enterTurn('round_bear', 1) },
          { label: 'Runde 2', onClick: () => enterTurn('round_bear', 2) },
          {
            label: 'Finale',
            onClick: () => {
              setStage('finale_guide');
              goTop();
            },
          },
        ].map((item, idx) => (
          <button
            key={item.label}
            type="button"
            className={`tut-step-chip ${progressPhase === idx ? 'current' : ''} ${progressPhase > idx ? 'done' : ''}`}
            onClick={item.onClick}
          >
            <span className="tut-step-num">{progressPhase > idx ? '✓' : idx + 1}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="tut-main">
        {/* ===== STAGE 0: WELCOME ===== */}
        {stage === 'welcome' && (
          <div className="tut-card">
            <div className="tut-welcome-hero">
              <img
                src="./assets/titel.webp"
                alt="Guardians of the Forest"
                className="tut-welcome-cover"
              />
              <div>
                <span className="tut-eyebrow">Interaktive Spielanleitung für den Tisch</span>
                <h1>Willkommen bei Guardians of the Forest!</h1>
                <p className="tut-lead">
                  Ihr haltet das physische Brettspiel vor euch? Perfekt! Diese Anleitung führt euch{' '}
                  <strong>Schritt für Schritt durch den Aufbau</strong> und begleitet euch durch die{' '}
                  <strong>ersten Runden am Spieltisch</strong> – ganz ohne langes Regelheft-Blättern.
                </p>
              </div>
            </div>

            <div className="tut-callout gold">
              <strong>📜 Worum geht es?</strong>
              <p style={{ margin: '6px 0 0' }}>
                Die Schattenhexe hat die <strong>3 Mondkristalle</strong> gestohlen und das Herz des
                Waldes verdunkelt. Ihr arbeitet gemeinsam als <strong>Bär &amp; Hase</strong>, um
                alle 3 Kristalle zurückzuholen und die 3 Final-Prüfungen zu bestehen,{' '}
                <strong>bevor die Schattenhexe Feld 8 erreicht!</strong> Gleichzeitig verfolgt jeder
                ein geheimes Ziel, um am Ende mit den meisten Sternen{' '}
                <strong>Hüter des Zauberwaldes</strong> zu werden.
              </p>
            </div>

            <div className="tut-player-picker">
              <label>
                <Users size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Wie viele Personen spielen am Tisch mit?
              </label>
              <div className="tut-count-row">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`tut-count-btn ${playerCount === n ? 'active' : ''}`}
                    onClick={() => setPlayerCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="tut-team-preview">
                {playerCount === 2
                  ? 'Aufteilung: 1 Person spielt den Bären, 1 Person spielt den Hasen.'
                  : `Aufteilung: Teilt euch in 2 Teams auf – z. B. ${bearPlayers} Personen im Bären-Team und ${harePlayers} ${harePlayers === 1 ? 'Person' : 'Personen'} im Hasen-Team. Geheimziele & Sterne gehören immer jedem Spieler persönlich!`}
              </p>
            </div>

            <div className="tut-welcome-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setSetupIndex(0);
                  setStage('setup');
                  goTop();
                }}
              >
                <Play size={18} />
                Spielaufbau starten (9 kurze Schritte)
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => enterTurn('round_bear', 1)}
              >
                <Dices size={16} />
                Schon aufgebaut? Direkt zu Runde 1
              </button>
            </div>
          </div>
        )}

        {/* ===== STAGE 1: SETUP CHECKLIST ===== */}
        {stage === 'setup' && (
          <div className="tut-card">
            <div className="tut-progress-row">
              <span className="tut-eyebrow">
                Spielaufbau · Schritt {setupIndex + 1} von {SETUP_STEPS.length}
              </span>
              <div className="tut-progress-bar">
                <div
                  className="tut-progress-fill"
                  style={{ width: `${((setupIndex + 1) / SETUP_STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            <h2 className="tut-step-title">{SETUP_STEPS[setupIndex].title}</h2>
            <p className="tut-task-highlight">{SETUP_STEPS[setupIndex].shortTask}</p>

            {renderSetupVisual(SETUP_STEPS[setupIndex])}

            <ul className="tut-detail-list">
              {SETUP_STEPS[setupIndex].details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>

            {SETUP_STEPS[setupIndex].id === 'setup_teams' && (
              <div className="tut-callout emerald" style={{ marginTop: 12 }}>
                <strong>Eure Gruppe ({playerCount} Spieler):</strong>{' '}
                {playerCount === 2
                  ? '1 Spieler übernimmt den Bären, 1 Spieler den Hasen.'
                  : `${bearPlayers} Spieler bilden das Bären-Team, ${harePlayers} ${harePlayers === 1 ? 'Spieler bildet' : 'Spieler bilden'} das Hasen-Team.`}
              </div>
            )}

            {SETUP_STEPS[setupIndex].tip && (
              <div className="tut-callout gold" style={{ marginTop: 12 }}>
                <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                {SETUP_STEPS[setupIndex].tip}
              </div>
            )}

            <div className="tut-footer-nav">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  if (setupIndex === 0) {
                    setStage('welcome');
                  } else {
                    setSetupIndex((i) => i - 1);
                  }
                  goTop();
                }}
              >
                <ArrowLeft size={16} /> Zurück
              </button>

              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (setupIndex < SETUP_STEPS.length - 1) {
                    setSetupIndex((i) => i + 1);
                    goTop();
                  } else {
                    enterTurn('round_bear', 1);
                  }
                }}
              >
                <CheckCircle2 size={17} />
                {setupIndex < SETUP_STEPS.length - 1
                  ? 'Auf dem Tisch erledigt → Weiter'
                  : 'Aufbau fertig → Runde 1 starten!'}
              </button>
            </div>
          </div>
        )}

        {/* ===== STAGE 2/3: BEAR & HARE TURNS ===== */}
        {stage === 'round_bear' && renderTurnGuide('bear')}
        {stage === 'round_hare' && renderTurnGuide('hare')}

        {/* ===== END OF ROUND: SCHATTENHEXE ===== */}
        {stage === 'round_witch' && (
          <div className="tut-card">
            <div className="tut-turn-header">
              <img
                src="./assets/token_witch.webp"
                alt="Die Schattenhexe"
                className="tut-hero-avatar witch"
              />
              <div>
                <span className="tut-eyebrow">Ende von Runde {roundNum}</span>
                <h2>Die Schattenhexe rückt vor!</h2>
                <p className="tut-lead-small">
                  Beide Teams haben ihren Zug beendet – jetzt ist die Dunkelheit am Zug.
                </p>
              </div>
            </div>

            <div className="tut-witch-action">
              <Skull size={26} color="#e879f9" />
              <div>
                <strong>
                  Schiebt den Schattenmarker auf dem Spielplan von Feld {roundNum - 1} auf Feld{' '}
                  {roundNum}!
                </strong>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#e9d5ff' }}>
                  {roundNum >= 8
                    ? 'Achtung: Feld 8 erreicht! Wurde das Herz des Waldes noch nicht gerettet, gewinnt die Dunkelheit.'
                    : `Noch ${8 - roundNum} ${8 - roundNum === 1 ? 'Runde' : 'Runden'} Zeit, bevor die Schattenhexe Feld 8 erreicht!`}
                </p>
              </div>
            </div>

            {/* Visual track 0..8 */}
            <div className="tut-shadow-track">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                <div
                  key={step}
                  className={`tut-track-cell ${step === roundNum ? 'active' : ''} ${step < roundNum ? 'passed' : ''} ${step === 8 ? 'fatal' : ''}`}
                >
                  {step}
                </div>
              ))}
            </div>

            <div className="tut-callout emerald">
              <strong>♻️ Rundenwechsel-Check:</strong>
              <ul>
                <li>
                  Sowohl der <strong>Bär</strong> (Kraft-Wiederholung) als auch der{' '}
                  <strong>Hase</strong> (Geschick-Wiederholung) dürfen in der neuen Runde wieder
                  1× einen misslungenen Test wiederholen.
                </li>
                <li>
                  Hat jemand die <strong>Mondlaterne</strong>? Damit könntet ihr das Vorrücken der
                  Schattenhexe einmalig verhindern!
                </li>
              </ul>
            </div>

            {roundNum === 2 && (
              <div className="tut-callout gold">
                <strong>
                  <ShieldAlert size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Gut zu wissen ab jetzt – Wenn eine Figur 0 Herzen hat:
                </strong>
                <p style={{ margin: '6px 0 0' }}>
                  Verliert eine Figur ihr letztes Herz, kehrt sie sofort nach{' '}
                  <strong>„Zuhause“</strong> zurück, erhält <strong>2 Herzen</strong> wieder,{' '}
                  <strong>setzt ihren nächsten Zug aus</strong> und euer Team verliert{' '}
                  <strong>1 Waldmünze</strong> (falls vorhanden). Verlieren beide Figuren gleichzeitig
                  alle Herzen, gewinnt die Schattenhexe!
                </p>
              </div>
            )}

            <div className="tut-footer-nav">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => enterTurn('round_hare')}
              >
                <ArrowLeft size={16} /> Zurück zum Hasen
              </button>

              {roundNum === 1 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => enterTurn('round_bear', 2)}
                >
                  Marker auf Feld 1 gesetzt → Runde 2 starten
                  <ArrowRight size={17} />
                </button>
              ) : roundNum === 2 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setStage('finale_guide');
                    goTop();
                  }}
                >
                  Marker auf Feld 2 gesetzt → Finale &amp; Tipps ansehen
                  <ArrowRight size={17} />
                </button>
              ) : roundNum < 8 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => enterTurn('round_bear', roundNum + 1)}
                >
                  Weiter zu Runde {roundNum + 1}
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setStage('finale_guide');
                    goTop();
                  }}
                >
                  Finale &amp; Auswertung ansehen
                  <ArrowRight size={17} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ===== STAGE 4: FINALE & WINNING GUIDE ===== */}
        {stage === 'finale_guide' && (
          <div className="tut-card">
            <span className="tut-eyebrow">Tutorial abgeschlossen · Ihr beherrscht die Regeln!</span>
            <h2 className="tut-step-title">
              <Swords size={22} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              Das große Finale im Herz des Waldes
            </h2>
            <p className="tut-lead">
              Ihr habt die ersten beiden Runden gemeistert! Spielt genau nach diesem Rhythmus weiter
              (Bär → Hase → Schattenmarker +1), bis alle <strong>3 Mondkristalle</strong> (Felder
              12, 19 und 33) geborgen wurden.
            </p>

            <div className="tut-callout gold">
              <strong>⚡ So gewinnt ihr das Finale:</strong>
              <p style={{ margin: '6px 0 8px' }}>
                Sobald alle 3 Mondkristalle in der Mitte liegen, dürfen beide Figuren ins{' '}
                <strong>Herz des Waldes</strong> ziehen. Besteht dort alle{' '}
                <strong>3 Prüfungen</strong> (in beliebiger Reihenfolge – aber{' '}
                <strong>jede Figur muss mindestens 1 Prüfung bestehen!</strong>):
              </p>
              <ol className="tut-finale-list">
                <li>
                  <strong>Die Wurzeln öffnen:</strong> Kräftetest gegen <strong>7</strong> (mit Bärs
                  +2 Kraft reicht eine 5 oder 6!).
                </li>
                <li>
                  <strong>Den Hexenzauber brechen:</strong> Geschicklichkeitstest gegen{' '}
                  <strong>7</strong> (mit Hasens +2 Geschick reicht eine 5 oder 6!).
                </li>
                <li>
                  <strong>Mondkristalle einsetzen:</strong> Gebt gemeinsam{' '}
                  <strong>3 Waldmünzen</strong> ab und würfelt <strong>4 oder höher</strong>.
                </li>
              </ol>
              <p className="tut-muted" style={{ marginTop: 8 }}>
                Bei einem Fehlschlag verliert die aktive Figur 1 Lebensherz und ihr dürft es in einem
                späteren Zug erneut versuchen.
              </p>
            </div>

            <div className="tut-callout emerald">
              <strong>
                <Trophy size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Sieg &amp; persönlicher Gewinner („Hüter des Zauberwaldes“)
              </strong>
              <p style={{ margin: '6px 0 0' }}>
                Besteht ihr alle 3 Prüfungen, bevor der Schattenmarker Feld 8 erreicht, habt ihr{' '}
                <strong>gemeinsam gewonnen!</strong> Jetzt deckt jeder Spieler seine{' '}
                <strong>„Mein Geheimnis“</strong>-Karte auf: Wer sein Ziel erfüllt hat, erhält{' '}
                <strong>+3 Bonus-Sterne</strong>. Wer insgesamt die meisten Sterne gesammelt hat,
                trägt den Titel <strong>Hüter des Zauberwaldes</strong>!
              </p>
            </div>

            <div className="tut-welcome-actions" style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => enterTurn('round_bear', Math.min(8, Math.max(3, roundNum + 1)))}
              >
                <ChevronRight size={18} />
                Als Runden-Begleiter fortsetzen (Runde {Math.min(8, Math.max(3, roundNum + 1))})
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowCheatSheet(true)}
              >
                <HelpCircle size={16} />
                Spickzettel öffnen
              </button>

              <button type="button" className="btn-secondary" onClick={onStartSolo}>
                <Play size={16} />
                Solo-Webapp im Browser spielen
              </button>
            </div>
          </div>
        )}
      </main>

      {/* QUICK CHEAT SHEET MODAL */}
      {showCheatSheet && (
        <div className="modal-backdrop" onClick={() => setShowCheatSheet(false)}>
          <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <h2 className="modal-title" style={{ margin: 0 }}>
                Schnell-Spickzettel fürs Spielbrett
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowCheatSheet(false)}
              >
                <X size={16} /> Schließen
              </button>
            </div>

            <div className="tut-pill-grid" style={{ marginBottom: 14 }}>
              {(
                [
                  ['fields', 'Feldsymbole'],
                  ['actions', '5 Aktionen'],
                  ['items', 'Waldhändler'],
                  ['special', 'Herzen & Finale'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`tut-select-pill ${cheatTab === id ? 'active' : ''}`}
                  onClick={() => setCheatTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {cheatTab === 'fields' && (
              <div className="tut-cheat-list">
                {FIELD_LOOKUP.filter((f) => f.id !== 'stay').map((f) => (
                  <div key={f.id} className="tut-cheat-row">
                    <strong>
                      {f.emoji} {f.name}
                    </strong>
                    <p>{f.ruleText}</p>
                  </div>
                ))}
                <div className="tut-cheat-row">
                  <strong>🪵 Baumstämme</strong>
                  <p>
                    Der Bär räumt Baumstämme beim Überqueren dauerhaft aus dem Weg. Der Hase kann
                    blockierte Baumstämme nicht überqueren.
                  </p>
                </div>
              </div>
            )}

            {cheatTab === 'actions' && (
              <div className="tut-cheat-list">
                {ACTION_LOOKUP.map((a) => (
                  <div key={a.id} className="tut-cheat-row">
                    <strong>
                      {a.emoji} {a.name} ({a.when})
                    </strong>
                    <p>{a.ruleText}</p>
                  </div>
                ))}
              </div>
            )}

            {cheatTab === 'items' && (
              <div className="tut-shop-mini">
                {ITEM_ORDER.map((id) => {
                  const item = ITEM_CARDS[id];
                  return (
                    <div key={id} className="tut-shop-mini-item">
                      <img src={item.image} alt={item.name} />
                      <strong>
                        {item.name} ({item.cost} 🪙)
                      </strong>
                      <span>{item.description}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {cheatTab === 'special' && (
              <div className="tut-cheat-list">
                <div className="tut-cheat-row">
                  <strong>❤️ 0 Lebensherzen</strong>
                  <p>
                    Figur kehrt sofort nach „Zuhause“ zurück, erhält 2 Herzen wieder, verliert den
                    nächsten Zug und das Team verliert 1 Waldmünze (falls vorhanden). Verlieren
                    beide Figuren gleichzeitig alle Herzen → Niederlage!
                  </p>
                </div>
                <div className="tut-cheat-row">
                  <strong>🌑 Schattenmarker</strong>
                  <p>
                    Rückt nach jeder Runde (Bär + Hase) 1 Feld vor. Erreicht er Feld 8, bevor das
                    Herz des Waldes gerettet ist → Niederlage!
                  </p>
                </div>
                <div className="tut-cheat-row">
                  <strong>⚡ Das Finale (3 Prüfungen, jede Figur mind. 1)</strong>
                  <p>
                    1) Wurzeln öffnen: Kraft vs. 7 · 2) Hexenzauber brechen: Geschick vs. 7 · 3)
                    Mondkristalle einsetzen: 3 Waldmünzen gemeinsam abgeben &amp; 4+ würfeln.
                    Fehlschlag = −1 Herz.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
