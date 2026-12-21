import React, { useEffect, useState } from 'react';
import {
  Check,
  Coins,
  Dices,
  Feather,
  Heart,
  Hourglass,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Swords,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { LOG_BARRIERS } from '../game/boardData';
import { ITEM_CARDS, ITEM_ORDER, validateOwlAnswer } from '../game/cardsData';
import { canAttemptFinaleTrial, getPlayer } from '../game/engine';
import { CharacterId, GameState, ItemId, TestKind } from '../game/types';

interface PromptModalProps {
  state: GameState;
  canAct: boolean;
  onZaubertrankChoice: (choice: 'star' | 'shadow') => void;
  onSelectTestKind: (kind: TestKind) => void;
  onSetResponder: (playerId: string) => void;
  onRollTest: (reroll?: 'char' | 'feather') => void;
  onConfirmTest: () => void;
  onResolveEventCard: () => void;
  onBeaverRemoveLog: (logId: string) => void;
  onDornenfalleChoice: (bearIntercept: boolean) => void;
  onAnswerRiddle: (answer: string) => void;
  onFinishRiddle: () => void;
  onTimedChallengeResult: (success: boolean, detail: string) => void;
  onDwarfChoice: (help: boolean) => void;
  onFishSwap: (give: 'coin' | 'star' | 'heart' | 'none', get?: 'coin' | 'star' | 'heart') => void;
  onToadSwap: (
    action: 'coin_to_other' | 'coin_from_other' | 'heart_to_other' | 'heart_from_other' | 'none'
  ) => void;
  onEventRewardChoice: (reward: 'coin' | 'star') => void;
  onDamageChoice: (useAmulet: boolean) => void;
  onWitchAdvanceChoice: (useLanternHolder: CharacterId | null) => void;
  onBuyItem: (itemId: ItemId) => void;
  onCloseOptionalPrompt: () => void;
  onHelpChoice: (kind: 'coin' | 'heart') => void;
  onStartFinaleTrial: (trial: 'wurzeln' | 'zauber' | 'kristalle') => void;
}

export const PromptModal: React.FC<PromptModalProps> = ({
  state,
  canAct,
  onZaubertrankChoice,
  onSelectTestKind,
  onSetResponder,
  onRollTest,
  onConfirmTest,
  onResolveEventCard,
  onBeaverRemoveLog,
  onDornenfalleChoice,
  onAnswerRiddle,
  onFinishRiddle,
  onTimedChallengeResult,
  onDwarfChoice,
  onFishSwap,
  onToadSwap,
  onEventRewardChoice,
  onDamageChoice,
  onWitchAdvanceChoice,
  onBuyItem,
  onCloseOptionalPrompt,
  onHelpChoice,
  onStartFinaleTrial,
}) => {
  const prompt = state.prompt;

  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [storyText, setStoryText] = useState('');
  const [owlHib, setOwlHib] = useState('');
  const [owlNoc, setOwlNoc] = useState('');
  const [owlError, setOwlError] = useState('');
  const [fairyWords, setFairyWords] = useState(['', '', '']);
  const [fishGive, setFishGive] = useState<'coin' | 'star' | 'heart'>('coin');
  const [fishGet, setFishGet] = useState<'coin' | 'star' | 'heart'>('star');

  useEffect(() => {
    setTimerRunning(false);
    setStoryText('');
    setOwlHib('');
    setOwlNoc('');
    setOwlError('');
    setFairyWords(['', '', '']);
    if (prompt?.type === 'event_fox') setSecondsLeft(30);
    if (prompt?.type === 'event_fairy') setSecondsLeft(10);
  }, [prompt?.type]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  if (!prompt) return null;

  const activeChar = state.characters[state.activeCharacter];
  const activePlayer = getPlayer(state, state.activePlayerId);

  const renderSpectatorNotice = (whoName: string) =>
    !canAct ? (
      <div className="mp-spectator-bar">
        <Hourglass size={14} /> Live-Ansicht · Warte auf Entscheidung von <strong>{whoName}</strong>...
      </div>
    ) : null;

  const renderResponderPicker = (currentPlayerId: string, disabled: boolean) => {
    if (state.players.length <= 1) return null;
    return (
      <div className="mp-responder-box">
        <small>
          <Users size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Wer übernimmt diese Herausforderung? (Sterne gehen an diesen Spieler):
        </small>
        <div className="mp-responder-pills">
          {state.players.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={disabled || !canAct}
              className={`mp-switch-pill ${p.id === currentPlayerId ? 'active' : ''}`}
              onClick={() => onSetResponder(p.id)}
            >
              <span className="mp-color-dot" style={{ background: p.color }} />
              {p.name} ({p.team === 'bear' ? '🐻' : '🐰'})
            </button>
          ))}
        </div>
      </div>
    );
  };

  // 1. ZAUBERTRANK
  if (prompt.type === 'zaubertrank') {
    const ch = state.characters[prompt.characterId];
    const pl = getPlayer(state, prompt.playerId);
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <h2 className="modal-title">✨ Zaubertrank gefunden!</h2>
          <p className="modal-desc">
            <strong>{pl.name}</strong> ({ch.name}) entdeckt einen schimmernden Zaubertrank. Wähle
            eine Wirkung:
          </p>
          {renderSpectatorNotice(pl.name)}
          <div className="choice-grid">
            <button
              type="button"
              className="btn-primary"
              disabled={!canAct}
              onClick={() => onZaubertrankChoice('star')}
            >
              <Star size={17} /> +1 Stern für {pl.name}
            </button>
            <button
              type="button"
              className="btn-magic"
              disabled={!canAct || state.shadowPos <= 0}
              onClick={() => onZaubertrankChoice('shadow')}
            >
              <Sparkles size={17} /> Schattenhexe 1 Feld zurück
              {state.shadowPos <= 0 ? ' (bereits 0)' : ''}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. DICE TEST
  if (prompt.type === 'test') {
    const t = prompt.test;
    const rollerChar = state.characters[t.roller];
    const rollerPlayer = getPlayer(state, t.rollerPlayerId);
    const total = t.rawRoll !== null ? t.rawRoll + t.bonus : null;

    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className={t.cardImage ? 'modal-split' : ''}>
            {t.cardImage && (
              <div className="card-artwork-frame">
                <img src={t.cardImage} alt={t.title} />
              </div>
            )}
            <div>
              <h2 className="modal-title">{t.title}</h2>
              <p className="modal-desc">{t.description}</p>
              {renderSpectatorNotice(rollerPlayer.name)}

              {t.allowPlayerSwitch && !t.resolved && renderResponderPicker(t.rollerPlayerId, false)}

              <div className="dice-box">
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                  Prüfling: <strong style={{ color: 'var(--gold)' }}>{rollerPlayer.name}</strong> (
                  {rollerChar.name}) · Zielwert:{' '}
                  <strong style={{ color: '#fff' }}>{t.difficulty} oder höher</strong>
                </div>

                {!t.resolved && t.allowedKinds.length > 1 && (
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    {t.allowedKinds.map((kind) => {
                      const b =
                        (t.roller === 'bear' && kind === 'kraft') ||
                        (t.roller === 'hare' && kind === 'geschick')
                          ? 2
                          : 0;
                      return (
                        <button
                          key={kind}
                          type="button"
                          disabled={!canAct}
                          className={`choice-btn ${t.chosenKind === kind ? 'selected' : ''}`}
                          onClick={() => onSelectTestKind(kind)}
                          style={{ flex: 1 }}
                        >
                          {kind === 'kraft' ? 'Kraft' : 'Geschick'} {b > 0 ? `(+${b})` : '(+0)'}
                        </button>
                      );
                    })}
                  </div>
                )}

                {!t.resolved ? (
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!canAct}
                    onClick={() => onRollTest()}
                  >
                    <Dices size={18} />
                    Prüfung würfeln (1W6
                    {t.bonus > 0
                      ? ` + ${t.bonus} ${t.chosenKind === 'kraft' ? 'Kraft' : 'Geschick'}`
                      : ''}
                    )
                  </button>
                ) : (
                  <div>
                    <div className="dice-result-line">
                      <div className="dice-big">{t.rawRoll}</div>
                      <div>
                        <div>
                          Würfel {t.rawRoll}
                          {t.bonus > 0 ? ` + ${t.bonus} Bonus` : ''} ={' '}
                          <strong style={{ color: 'var(--gold)', fontSize: '1.2rem' }}>
                            {total}
                          </strong>{' '}
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            (Ziel: {t.difficulty})
                          </span>
                        </div>
                        <span className={`result-badge ${t.success ? 'ok' : 'fail'}`}>
                          {t.success ? '✓ Prüfung bestanden!' : '✗ Nicht bestanden'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                      {t.canUseCharReroll && (
                        <button
                          type="button"
                          className="btn-magic"
                          disabled={!canAct}
                          onClick={() => onRollTest('char')}
                        >
                          <RefreshCw size={15} />
                          {t.roller === 'bear'
                            ? 'Bär: Kraft-Wiederholung nutzen'
                            : 'Hase: Geschick-Wiederholung nutzen'}
                        </button>
                      )}
                      {t.canUseFeather && (
                        <button
                          type="button"
                          className="btn-magic"
                          disabled={!canAct}
                          onClick={() => onRollTest('feather')}
                        >
                          <Feather size={15} />
                          Zauberfeder nutzen (Neu würfeln)
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={!canAct}
                        onClick={onConfirmTest}
                      >
                        <Check size={16} /> Ergebnis übernehmen
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. EVENT CARD REVEAL
  if (prompt.type === 'event_reveal') {
    const c = prompt.card;
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={c.image} alt={c.title} />
            </div>
            <div>
              <span className="pill stars" style={{ marginBottom: 10 }}>
                <Sparkles size={13} /> Ereigniskarte gezogen ({activePlayer.name})
              </span>
              <h2 className="modal-title">{c.title}</h2>
              <p className="modal-desc">{c.text}</p>
              {renderSpectatorNotice(activePlayer.name)}
              <button
                type="button"
                className="btn-primary"
                disabled={!canAct}
                onClick={onResolveEventCard}
              >
                Ereignis ausführen
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. DIE WALDFREUNDE
  if (prompt.type === 'event_beaver') {
    const intact = LOG_BARRIERS.filter((l) => !state.brokenLogs.includes(l.id));
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">Die Waldfreunde</h2>
              <p className="modal-desc">
                Ein fleißiger Biber hilft euch! Wähle einen Baumstamm, der sofort entfernt werden
                soll:
              </p>
              {renderSpectatorNotice(activePlayer.name)}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {intact.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className="choice-btn"
                    disabled={!canAct}
                    onClick={() => onBeaverRemoveLog(l.id)}
                  >
                    🪵 {l.label} entfernen
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. DIE DORNENFALLE
  if (prompt.type === 'event_dornenfalle') {
    const victim = state.characters[prompt.victim];
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">Die Dornenfalle!</h2>
              <p className="modal-desc">
                {victim.name} droht 1 Lebensherz zu verlieren. Der Bär darf versuchen, den Schaden
                mit einem Kräftetest gegen 5 abzufangen!
              </p>
              {renderSpectatorNotice('Team Bär / Betroffenes Team')}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct}
                  onClick={() => onDornenfalleChoice(true)}
                >
                  <Shield size={16} /> Bär fängt ab (Kräftetest gegen 5, +2 Bonus)
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  disabled={!canAct}
                  onClick={() => onDornenfalleChoice(false)}
                >
                  Schaden hinnehmen (−1 Herz für {victim.name})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 6. WALDRÄTSEL 1–6
  if (prompt.type === 'event_riddle') {
    const c = prompt.card;
    const responder = getPlayer(state, prompt.responderPlayerId);
    const rewardLabel = c.riddleReward === 'star' ? '1 Stern' : '1 Waldmünze';
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={c.image} alt={c.title} />
            </div>
            <div>
              <h2 className="modal-title">{c.title}</h2>
              <p className="modal-desc">
                Von welchem Baum stammt dieses Laubblatt? Richtige Antwort bringt{' '}
                <strong>{rewardLabel}</strong> für <strong>{responder.name}</strong>!
              </p>
              {renderSpectatorNotice(responder.name)}
              {prompt.allowTakeover &&
                !prompt.answered &&
                renderResponderPicker(prompt.responderPlayerId, false)}

              <div className="choice-grid">
                {(c.riddleOptions || []).map((opt) => {
                  let cls = 'choice-btn';
                  if (prompt.answered) {
                    if (opt === c.riddleAnswer) cls += ' correct';
                    else if (opt === prompt.chosen) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      disabled={!canAct || Boolean(prompt.answered)}
                      onClick={() => onAnswerRiddle(opt)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {prompt.answered && (
                <div>
                  <p
                    style={{
                      color: prompt.correct ? '#6ee7b7' : '#fda4af',
                      fontWeight: 700,
                      marginBottom: 12,
                    }}
                  >
                    {prompt.correct
                      ? `Richtig! Es ist ein ${c.riddleAnswer}-Blatt (+${rewardLabel})!`
                      : `Knapp daneben – die richtige Antwort war: ${c.riddleAnswer}.`}
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!canAct}
                    onClick={onFinishRiddle}
                  >
                    Weiter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 7. DER GESELLIGE FUCHS
  if (prompt.type === 'event_fox') {
    const responder = getPlayer(state, prompt.responderPlayerId);
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">{prompt.card.title}</h2>
              <p className="modal-desc">{prompt.card.text}</p>
              {renderSpectatorNotice(responder.name)}
              {prompt.allowTakeover && renderResponderPicker(prompt.responderPlayerId, false)}

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                <div className={`timer-ring ${secondsLeft <= 5 && timerRunning ? 'urgent' : ''}`}>
                  {secondsLeft}s
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSecondsLeft(30);
                    setTimerRunning(true);
                  }}
                >
                  <Timer size={16} /> {timerRunning ? 'Neu starten' : '30s-Timer starten'}
                </button>
              </div>

              <textarea
                rows={3}
                className="input-field"
                placeholder="Optional: Kurze Waldgeschichte eintippen oder laut erzählen..."
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
              />

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct}
                  onClick={() =>
                    onTimedChallengeResult(
                      true,
                      `Der gesellige Fuchs lauscht ${responder.name} begeistert (+1 Stern)!`
                    )
                  }
                >
                  <Star size={16} /> Geschafft! (+1 ★ für {responder.name})
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() =>
                    onTimedChallengeResult(false, 'Die Geschichte war diesmal nicht fertig.')
                  }
                >
                  Nicht geschafft
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. DIE ALTE EULE
  if (prompt.type === 'event_owl') {
    const responder = getPlayer(state, prompt.responderPlayerId);
    const checkOwl = () => {
      if (validateOwlAnswer(owlHib, owlNoc)) {
        onTimedChallengeResult(
          true,
          `Die alte Eule nickt ${responder.name} weise zu (${owlHib} & ${owlNoc} → +1 Stern)!`
        );
      } else {
        setOwlError(
          'Mindestens eines der Tiere wurde nicht erkannt (z. B. Igel / Murmeltier & Eule / Fuchs).'
        );
      }
    };
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">{prompt.card.title}</h2>
              <p className="modal-desc">{prompt.card.text}</p>
              {renderSpectatorNotice(responder.name)}
              {prompt.allowTakeover && renderResponderPicker(prompt.responderPlayerId, false)}

              <label style={{ fontSize: '0.82rem', color: 'var(--gold)' }}>
                Tier im Winterschlaf (z. B. Igel, Murmeltier, Siebenschläfer):
              </label>
              <input
                type="text"
                className="input-field"
                value={owlHib}
                disabled={!canAct}
                onChange={(e) => {
                  setOwlHib(e.target.value);
                  setOwlError('');
                }}
                placeholder="Winterschlaf-Tier..."
              />

              <label style={{ fontSize: '0.82rem', color: 'var(--gold)' }}>
                Nachtaktives Tier (z. B. Eule, Fuchs, Fledermaus):
              </label>
              <input
                type="text"
                className="input-field"
                value={owlNoc}
                disabled={!canAct}
                onChange={(e) => {
                  setOwlNoc(e.target.value);
                  setOwlError('');
                }}
                placeholder="Nachtaktives Tier..."
              />

              {owlError && (
                <p style={{ color: '#fda4af', fontSize: '0.82rem', marginTop: -4 }}>{owlError}</p>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct}
                  onClick={checkOwl}
                >
                  Antwort prüfen (+1 ★ für {responder.name})
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() =>
                    onTimedChallengeResult(false, 'Die alte Eule schüttelt den Kopf.')
                  }
                >
                  Aufgeben
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 9. DIE KRISTALLFEE
  if (prompt.type === 'event_fairy') {
    const responder = getPlayer(state, prompt.responderPlayerId);
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">{prompt.card.title}</h2>
              <p className="modal-desc">{prompt.card.text}</p>
              {renderSpectatorNotice(responder.name)}
              {prompt.allowTakeover && renderResponderPicker(prompt.responderPlayerId, false)}

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                <div className={`timer-ring ${secondsLeft <= 3 && timerRunning ? 'urgent' : ''}`}>
                  {secondsLeft}s
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSecondsLeft(10);
                    setTimerRunning(true);
                  }}
                >
                  <Timer size={16} /> 10s-Timer starten
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[0, 1, 2].map((i) => (
                  <input
                    key={i}
                    type="text"
                    className="input-field"
                    placeholder={`Magisch ${i + 1}`}
                    value={fairyWords[i]}
                    onChange={(e) => {
                      const next = [...fairyWords];
                      next[i] = e.target.value;
                      setFairyWords(next);
                    }}
                  />
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct}
                  onClick={() =>
                    onTimedChallengeResult(
                      true,
                      `Die Kristallfee belohnt ${responder.name} (+1 Stern)!`
                    )
                  }
                >
                  <Star size={16} /> Geschafft! (+1 ★ für {responder.name})
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() =>
                    onTimedChallengeResult(false, 'Die 10 Sekunden waren leider um.')
                  }
                >
                  Nicht geschafft
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 10. DER VERLORENE ZWERG
  if (prompt.type === 'event_dwarf') {
    const canAfford = activeChar.coins >= 1;
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">{prompt.card.title}</h2>
              <p className="modal-desc">{prompt.card.text}</p>
              {renderSpectatorNotice(activePlayer.name)}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct || !canAfford}
                  onClick={() => onDwarfChoice(true)}
                >
                  <Coins size={16} /> 1 Münze geben → +2 ★ für {activePlayer.name}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() => onDwarfChoice(false)}
                >
                  Ablehnen
                </button>
              </div>
              {!canAfford && (
                <p style={{ fontSize: '0.82rem', color: '#fda4af', marginTop: 8 }}>
                  {activeChar.name} hat aktuell keine Waldmünze.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 11. DER KRISTALLFISCH
  if (prompt.type === 'event_fish') {
    const canGive = (r: 'coin' | 'star' | 'heart') => {
      if (r === 'coin') return activeChar.coins >= 1;
      if (r === 'star') return activePlayer.stars >= 1;
      return activeChar.hearts >= 2;
    };
    const canGet = (r: 'coin' | 'star' | 'heart') => {
      if (r === fishGive) return false;
      if (r === 'heart') return activeChar.hearts < activeChar.maxHearts;
      return true;
    };
    const labels = { coin: '1 Waldmünze', star: '1 Stern', heart: '1 Lebensherz' };

    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">{prompt.card.title}</h2>
              <p className="modal-desc">{prompt.card.text}</p>
              {renderSpectatorNotice(activePlayer.name)}

              <div style={{ marginBottom: 10 }}>
                <small style={{ color: 'var(--gold)' }}>Abgeben:</small>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  {(['coin', 'star', 'heart'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={!canAct || !canGive(r)}
                      className={`choice-btn ${fishGive === r ? 'selected' : ''}`}
                      onClick={() => setFishGive(r)}
                      style={{ flex: 1, padding: '8px 6px', fontSize: '0.82rem' }}
                    >
                      {labels[r]}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <small style={{ color: 'var(--emerald)' }}>Erhalten:</small>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  {(['coin', 'star', 'heart'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={!canAct || !canGet(r)}
                      className={`choice-btn ${fishGet === r ? 'selected' : ''}`}
                      onClick={() => setFishGet(r)}
                      style={{ flex: 1, padding: '8px 6px', fontSize: '0.82rem' }}
                    >
                      {labels[r]}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct || !canGive(fishGive) || !canGet(fishGet)}
                  onClick={() => onFishSwap(fishGive, fishGet)}
                >
                  Tauschen
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() => onFishSwap('none')}
                >
                  Nicht tauschen
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 12. DIE MOORKRÖTE
  if (prompt.type === 'event_toad') {
    const otherId: CharacterId = state.activeCharacter === 'bear' ? 'hare' : 'bear';
    const other = state.characters[otherId];
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={prompt.card.image} alt={prompt.card.title} />
            </div>
            <div>
              <h2 className="modal-title">{prompt.card.title}</h2>
              <p className="modal-desc">
                Tausche oder teile eine Ressource zwischen {activeChar.name} und {other.name}:
              </p>
              {renderSpectatorNotice(activePlayer.name)}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  type="button"
                  className="choice-btn"
                  disabled={!canAct || activeChar.coins < 1}
                  onClick={() => onToadSwap('coin_to_other')}
                >
                  🪙 {activeChar.name} gibt {other.name} 1 Waldmünze
                </button>
                <button
                  type="button"
                  className="choice-btn"
                  disabled={!canAct || other.coins < 1}
                  onClick={() => onToadSwap('coin_from_other')}
                >
                  🪙 {other.name} gibt {activeChar.name} 1 Waldmünze
                </button>
                <button
                  type="button"
                  className="choice-btn"
                  disabled={!canAct || activeChar.hearts < 2 || other.hearts >= other.maxHearts}
                  onClick={() => onToadSwap('heart_to_other')}
                >
                  ❤️ {activeChar.name} überträgt 1 Herz an {other.name}
                </button>
                <button
                  type="button"
                  className="choice-btn"
                  disabled={!canAct || other.hearts < 2 || activeChar.hearts >= activeChar.maxHearts}
                  onClick={() => onToadSwap('heart_from_other')}
                >
                  ❤️ {other.name} überträgt 1 Herz an {activeChar.name}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() => onToadSwap('none')}
                >
                  Keinen Tausch durchführen
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 13. DER EINKÄUFER / WALDHÄNDLER
  if (prompt.type === 'event_shopper' || prompt.type === 'shop') {
    const freeMode = prompt.type === 'event_shopper' || prompt.freeMode;
    const buyerId = prompt.type === 'shop' ? prompt.buyer : state.activeCharacter;
    const buyer = state.characters[buyerId];

    return (
      <div className="modal-backdrop">
        <div className="modal-card wide">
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
                {freeMode ? '🎁 Der Einkäufer – Gratis-Geschenk!' : '🛒 Der Waldhändler im Pilzdorf'}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {freeMode
                  ? `${buyer.name} darf eine beliebige verfügbare Wald-Gegenstandskarte kostenlos nehmen!`
                  : `${buyer.name} hat ${buyer.coins} Team-Waldmünzen. Jede Karte gibt es nur einmal.`}
              </p>
            </div>
            {!freeMode && canAct && (
              <button type="button" className="icon-btn" onClick={onCloseOptionalPrompt}>
                <X size={16} /> Abbrechen
              </button>
            )}
          </div>
          {renderSpectatorNotice(activePlayer.name)}

          <div className="shop-grid">
            {ITEM_ORDER.map((itemId) => {
              const item = ITEM_CARDS[itemId];
              const available = state.shopAvailable.includes(itemId);
              const affordable = freeMode || buyer.coins >= item.cost;
              return (
                <div key={itemId} className={`shop-slot ${!available ? 'sold-out' : ''}`}>
                  <img src={item.image} alt={item.name} />
                  {!available && <div className="sold-out-stamp">AUSVERKAUFT</div>}
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold)' }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', minHeight: 34 }}>
                    {item.description}
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ width: '100%', padding: '8px 10px', fontSize: '0.82rem' }}
                    disabled={!canAct || !available || !affordable}
                    onClick={() => onBuyItem(itemId)}
                  >
                    {!available
                      ? 'Ausverkauft'
                      : freeMode
                        ? 'Gratis nehmen'
                        : `Kaufen (${item.cost} 🪙)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 14. REWARD CHOICE
  if (prompt.type === 'event_reward_choice') {
    const pl = getPlayer(state, prompt.playerId);
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <h2 className="modal-title">Prüfung bestanden!</h2>
          <p className="modal-desc">
            <strong>{pl.name}</strong> wählt die Belohnung für „{prompt.card.title}“:
          </p>
          {renderSpectatorNotice(pl.name)}
          <div className="choice-grid">
            <button
              type="button"
              className="btn-primary"
              disabled={!canAct}
              onClick={() => onEventRewardChoice('coin')}
            >
              <Coins size={17} /> +1 Team-Waldmünze
            </button>
            <button
              type="button"
              className="btn-magic"
              disabled={!canAct}
              onClick={() => onEventRewardChoice('star')}
            >
              <Star size={17} /> +1 Stern für {pl.name}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 15. SCHUTZAMULETT
  if (prompt.type === 'damage_confirm') {
    const ch = state.characters[prompt.characterId];
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={ITEM_CARDS.schutzamulett.image} alt="Schutzamulett" />
            </div>
            <div>
              <h2 className="modal-title">Schutzamulett einsetzen?</h2>
              <p className="modal-desc">
                {ch.name} würde durch <strong>{prompt.reason}</strong> 1 Lebensherz verlieren!
                Möchtet ihr das <strong>Schutzamulett</strong> verbrauchen, um den Schaden komplett
                zu verhindern?
              </p>
              {renderSpectatorNotice(ch.name)}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct}
                  onClick={() => onDamageChoice(true)}
                >
                  <Shield size={16} /> Schutzamulett einsetzen (kein Herzverlust!)
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  disabled={!canAct}
                  onClick={() => onDamageChoice(false)}
                >
                  Amulett aufsparen (−1 Herz hinnehmen)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 16. MONDLATERNE
  if (prompt.type === 'witch_advance_confirm') {
    const bearHas = state.characters.bear.items.includes('mondlaterne');
    const holder: CharacterId = bearHas ? 'bear' : 'hare';
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div className="modal-split">
            <div className="card-artwork-frame">
              <img src={ITEM_CARDS.mondlaterne.image} alt="Mondlaterne" />
            </div>
            <div>
              <h2 className="modal-title">Mondlaterne einsetzen?</h2>
              <p className="modal-desc">
                Die Schattenhexe will von Feld {state.shadowPos} auf Feld {state.shadowPos + 1} (von{' '}
                {state.maxShadow}) vorrücken! <strong>{state.characters[holder].name}</strong>{' '}
                besitzt die <strong>Mondlaterne</strong>.
              </p>
              {renderSpectatorNotice(state.characters[holder].name)}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canAct}
                  onClick={() => onWitchAdvanceChoice(holder)}
                >
                  <Sparkles size={16} /> Mondlaterne einsetzen (Schattenhexe stoppen!)
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!canAct}
                  onClick={() => onWitchAdvanceChoice(null)}
                >
                  Aufsparen (Schattenhexe rückt vor)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 17. HELFEN MODAL
  if (prompt.type === 'help_modal') {
    const helper = state.characters[prompt.helper];
    const targetId: CharacterId = prompt.helper === 'bear' ? 'hare' : 'bear';
    const target = state.characters[targetId];
    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="modal-title">Aktion: Helfen</h2>
            {canAct && (
              <button type="button" className="icon-btn" onClick={onCloseOptionalPrompt}>
                <X size={16} /> Abbrechen
              </button>
            )}
          </div>
          <p className="modal-desc">
            {helper.name} und {target.name} stehen am selben Ort! Wie möchtet ihr helfen?
          </p>
          {renderSpectatorNotice(activePlayer.name)}
          <div className="choice-grid">
            <button
              type="button"
              className="btn-primary"
              disabled={!canAct || helper.coins < 1}
              onClick={() => onHelpChoice('coin')}
            >
              <Coins size={16} /> 1 Waldmünze an {target.name} geben
            </button>
            <button
              type="button"
              className="btn-magic"
              disabled={!canAct || target.hearts >= target.maxHearts}
              onClick={() => onHelpChoice('heart')}
            >
              <Heart size={16} /> 1 Herz bei {target.name} heilen
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 18. FINALE PRÜFUNGEN MODAL
  if (prompt.type === 'finale_modal') {
    const ch = state.characters[prompt.characterId];
    const pl = getPlayer(state, prompt.playerId);
    const trials: Array<{ id: 'wurzeln' | 'zauber' | 'kristalle'; name: string; desc: string }> = [
      {
        id: 'wurzeln',
        name: '1. Die Wurzeln öffnen',
        desc: 'Kräftetest gegen Schwierigkeitsstufe 7 (Bär hat +2 Kraft!).',
      },
      {
        id: 'zauber',
        name: '2. Den Hexenzauber brechen',
        desc: 'Geschicklichkeitstest gegen Schwierigkeitsstufe 7 (Hase hat +2 Geschick!).',
      },
      {
        id: 'kristalle',
        name: '3. Mondkristalle einsetzen',
        desc: 'Gebt gemeinsam 3 Waldmünzen ab und würfelt 4 oder höher.',
      },
    ];

    return (
      <div className="modal-backdrop">
        <div className="modal-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="modal-title">⚡ Das Finale im Herz des Waldes</h2>
            {canAct && (
              <button type="button" className="icon-btn" onClick={onCloseOptionalPrompt}>
                <X size={16} /> Zurück
              </button>
            )}
          </div>
          <p className="modal-desc">
            <strong>{pl.name}</strong> ({ch.name}) tritt der Schattenhexe entgegen! Besteht alle 3
            Prüfungen – jede Figur muss mindestens eine Prüfung bestehen.
          </p>
          {renderSpectatorNotice(pl.name)}

          <div className="finale-trials-list">
            {trials.map((tr) => {
              const doneBy = state.finale[tr.id];
              const check = canAttemptFinaleTrial(state, prompt.characterId, tr.id);
              return (
                <div key={tr.id} className={`trial-row ${doneBy ? 'done' : ''}`}>
                  <div>
                    <h5>
                      {tr.name}{' '}
                      {doneBy && (
                        <span style={{ color: '#6ee7b7', fontSize: '0.8rem' }}>
                          ✓ Bestanden von {state.characters[doneBy].name}
                        </span>
                      )}
                    </h5>
                    <p>{tr.desc}</p>
                    {!doneBy && !check.allowed && (
                      <p style={{ color: '#fda4af', marginTop: 4 }}>{check.reason}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-magic"
                    disabled={!canAct || !check.allowed}
                    onClick={() => onStartFinaleTrial(tr.id)}
                  >
                    <Swords size={15} /> {doneBy ? 'Erledigt' : 'Prüfung starten'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
