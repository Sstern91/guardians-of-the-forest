import React from 'react';
import { RotateCcw, Star, Trophy, Skull } from 'lucide-react';
import { evaluateSecretGoal, SECRET_GOALS_BY_ID } from '../game/cardsData';
import { getSoloRank } from '../game/engine';
import { GameState } from '../game/types';

interface GameOverModalProps {
  state: GameState;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  onPlayAgain,
  onBackToTitle,
}) => {
  if (state.outcome === 'playing') return null;

  const isVictory = state.outcome === 'victory';
  const bearGoal = SECRET_GOALS_BY_ID[state.characters.bear.secretGoalId];
  const hareGoal = SECRET_GOALS_BY_ID[state.characters.hare.secretGoalId];
  const bearEval = evaluateSecretGoal(state, 'bear');
  const hareEval = evaluateSecretGoal(state, 'hare');

  const collectedStars = state.characters.bear.stars + state.characters.hare.stars;
  const bonusStars =
    (isVictory && bearEval.fulfilled ? 3 : 0) + (isVictory && hareEval.fulfilled ? 3 : 0);
  const totalStars = collectedStars + bonusStars;
  const rank = getSoloRank(totalStars);

  return (
    <div className="modal-backdrop">
      <div className="modal-card wide">
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 6 }}>
            {isVictory ? (
              <Trophy size={48} color="#facc15" />
            ) : (
              <Skull size={48} color="#c084fc" />
            )}
          </div>
          <h2 className="modal-title" style={{ fontSize: '1.85rem' }}>
            {isVictory
              ? 'Sieg! Die Schattenhexe ist besiegt!'
              : state.outcome === 'defeat_shadow'
                ? 'Die Dunkelheit hat gesiegt...'
                : 'Beide Helden wurden überwältigt...'}
          </h2>
          <p className="modal-desc" style={{ maxWidth: 620, margin: '0 auto' }}>
            {isVictory
              ? `Das Herz des Waldes erstrahlt wieder in vollem Glanz! Du hast den Zauberwald in Runde ${state.round} gerettet.`
              : state.outcome === 'defeat_shadow'
                ? `Die Schattenhexe hat Feld ${state.maxShadow} erreicht, bevor alle drei Prüfungen bestanden wurden.`
                : 'Der Bär und der Hase haben gleichzeitig alle Lebensherzen verloren.'}
          </p>
        </div>

        {isVictory && (
          <div
            style={{
              background: 'rgba(244, 208, 111, 0.1)',
              border: '1px solid var(--border-gold)',
              borderRadius: 16,
              padding: 16,
              marginBottom: 18,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Dein Solo-Rang</div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                color: 'var(--gold)',
                margin: '4px 0',
              }}
            >
              {rank.title}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#e5e7eb', marginBottom: 10 }}>
              {rank.subtitle}
            </div>
            <div
              style={{
                display: 'inline-flex',
                gap: 16,
                flexWrap: 'wrap',
                justifyContent: 'center',
                fontSize: '0.92rem',
                fontWeight: 700,
              }}
            >
              <span>Gesammelte Sterne: {collectedStars} ★</span>
              <span>Geheimziel-Bonus: +{bonusStars} ★</span>
              <span style={{ color: '#facc15', fontSize: '1.05rem' }}>
                <Star size={16} fill="#facc15" style={{ verticalAlign: 'middle' }} /> Gesamt:{' '}
                {totalStars} Sterne
              </span>
            </div>
          </div>
        )}

        <h4
          style={{
            color: 'var(--gold)',
            fontFamily: 'var(--font-display)',
            margin: '0 0 10px',
            textAlign: 'center',
          }}
        >
          Aufgedeckte Geheimziele („Mein Geheimnis“)
        </h4>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 16,
            marginBottom: 20,
          }}
        >
          {[
            { label: 'Der Bär', goal: bearGoal, evalRes: bearEval },
            { label: 'Der Hase', goal: hareGoal, evalRes: hareEval },
          ].map(({ label, goal, evalRes }) => (
            <div
              key={label}
              style={{
                display: 'grid',
                gridTemplateColumns: '110px 1fr',
                gap: 12,
                background: 'rgba(0,0,0,0.3)',
                border: `1px solid ${evalRes.fulfilled ? '#34d399' : 'rgba(255,255,255,0.14)'}`,
                borderRadius: 14,
                padding: 12,
                alignItems: 'center',
              }}
            >
              <div className="card-artwork-frame">
                <img src={goal.image} alt={goal.title} />
              </div>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{label}</div>
                <strong style={{ color: 'var(--gold)', fontSize: '1rem' }}>{goal.title}</strong>
                <p style={{ fontSize: '0.82rem', margin: '4px 0 8px', color: '#e2e8f0' }}>
                  {goal.description}
                </p>
                <span className={`result-badge ${evalRes.fulfilled ? 'ok' : 'fail'}`}>
                  {evalRes.fulfilled ? '✓ Erfüllt (+3 Sterne)' : `✗ ${evalRes.progressText}`}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          <button type="button" className="btn-primary" onClick={onPlayAgain}>
            <RotateCcw size={17} /> Nochmal spielen
          </button>
          <button type="button" className="btn-secondary" onClick={onBackToTitle}>
            Zum Titelbildschirm
          </button>
        </div>
      </div>
    </div>
  );
};
