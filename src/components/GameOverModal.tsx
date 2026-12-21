import React from 'react';
import { Crown, RotateCcw, Skull, Star, Trophy } from 'lucide-react';
import { evaluatePlayerSecretGoal, SECRET_GOALS_BY_ID } from '../game/cardsData';
import { getSoloRank } from '../game/engine';
import { GameState } from '../game/types';

interface GameOverModalProps {
  state: GameState;
  isHostOrLocal: boolean;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  state,
  isHostOrLocal,
  onPlayAgain,
  onBackToTitle,
}) => {
  if (state.outcome === 'playing') return null;

  const isVictory = state.outcome === 'victory';
  const isSolo = state.playMode === 'solo';

  const ranked = state.players
    .map((p) => {
      const goal = SECRET_GOALS_BY_ID[p.secretGoalId];
      const evalRes = evaluatePlayerSecretGoal(state, p.id);
      const bonus = isVictory && evalRes.fulfilled ? 3 : 0;
      return {
        player: p,
        goal,
        evalRes,
        bonus,
        totalStars: p.stars + bonus,
      };
    })
    .sort((a, b) => b.totalStars - a.totalStars);

  const soloCollected = ranked.reduce((s, r) => s + r.player.stars, 0);
  const soloBonus = ranked.reduce((s, r) => s + r.bonus, 0);
  const soloTotal = soloCollected + soloBonus;
  const soloRank = getSoloRank(soloTotal);

  const topScore = ranked[0]?.totalStars ?? 0;
  const winners = isVictory ? ranked.filter((r) => r.totalStars === topScore) : [];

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
                : 'Beide Teams wurden überwältigt...'}
          </h2>
          <p className="modal-desc" style={{ maxWidth: 640, margin: '0 auto' }}>
            {isVictory
              ? `Das Herz des Waldes erstrahlt wieder in vollem Glanz! Der Zauberwald wurde in Runde ${state.round} gerettet.`
              : state.outcome === 'defeat_shadow'
                ? `Die Schattenhexe hat Feld ${state.maxShadow} erreicht, bevor alle drei Prüfungen bestanden wurden.`
                : 'Team Bär und Team Hase haben gleichzeitig alle Lebensherzen verloren.'}
          </p>
        </div>

        {isVictory && isSolo && (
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
              {soloRank.title}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#e5e7eb', marginBottom: 10 }}>
              {soloRank.subtitle}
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
              <span>Gesammelte Sterne: {soloCollected} ★</span>
              <span>Geheimziel-Bonus: +{soloBonus} ★</span>
              <span style={{ color: '#facc15', fontSize: '1.05rem' }}>
                <Star size={16} fill="#facc15" style={{ verticalAlign: 'middle' }} /> Gesamt:{' '}
                {soloTotal} Sterne
              </span>
            </div>
          </div>
        )}

        {isVictory && !isSolo && winners.length > 0 && (
          <div
            style={{
              background: 'rgba(244, 208, 111, 0.12)',
              border: '1.5px solid var(--border-gold-strong)',
              borderRadius: 16,
              padding: 16,
              marginBottom: 18,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--emerald)', fontWeight: 700 }}>
              <Crown size={16} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              {winners.length === 1
                ? 'Hüter des Zauberwaldes'
                : 'Gleichstand – Gemeinsame Hüter des Zauberwaldes!'}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                color: 'var(--gold)',
                margin: '4px 0',
              }}
            >
              {winners.map((w) => w.player.name).join(' & ')}
            </div>
            <div style={{ fontSize: '0.96rem', color: '#fef08a', fontWeight: 700 }}>
              <Star size={16} fill="#facc15" style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {topScore} Sterne insgesamt!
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 14,
            marginBottom: 20,
          }}
        >
          {ranked.map(({ player, goal, evalRes, bonus, totalStars }) => {
            const isChamp = isVictory && !isSolo && totalStars === topScore;
            return (
              <div
                key={player.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '94px 1fr',
                  gap: 12,
                  background: isChamp ? 'rgba(244, 208, 111, 0.1)' : 'rgba(0,0,0,0.3)',
                  border: `1.5px solid ${
                    isChamp
                      ? 'var(--gold)'
                      : evalRes.fulfilled
                        ? '#34d399'
                        : 'rgba(255,255,255,0.14)'
                  }`,
                  borderRadius: 14,
                  padding: 12,
                  alignItems: 'center',
                }}
              >
                <div className="card-artwork-frame">
                  <img src={goal.image} alt={goal.title} />
                </div>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                    }}
                  >
                    <strong style={{ color: '#fff', fontSize: '0.96rem' }}>
                      {!isSolo && (
                        <span
                          className="mp-color-dot"
                          style={{ background: player.color, marginRight: 6 }}
                        />
                      )}
                      {player.name}
                    </strong>
                    {!isSolo && (
                      <span style={{ color: '#fef08a', fontWeight: 800, fontSize: '0.95rem' }}>
                        {totalStars} ★
                      </span>
                    )}
                  </div>
                  {!isSolo && (
                    <div
                      style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}
                    >
                      Team {player.team === 'bear' ? 'Bär 🐻' : 'Hase 🐰'} · Gesammelt:{' '}
                      {player.stars} ★{bonus > 0 ? ` + ${bonus} ★ Geheimziel` : ''}
                    </div>
                  )}
                  <strong style={{ color: 'var(--gold)', fontSize: '0.88rem' }}>{goal.title}</strong>
                  <p style={{ fontSize: '0.78rem', margin: '3px 0 6px', color: '#e2e8f0' }}>
                    {goal.description}
                  </p>
                  <span className={`result-badge ${evalRes.fulfilled ? 'ok' : 'fail'}`}>
                    {evalRes.fulfilled ? '✓ Erfüllt (+3 Sterne)' : `✗ ${evalRes.progressText}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {isHostOrLocal && (
            <button type="button" className="btn-primary" onClick={onPlayAgain}>
              <RotateCcw size={17} /> Nochmal spielen
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={onBackToTitle}>
            Zum Hauptmenü
          </button>
        </div>
      </div>
    </div>
  );
};
