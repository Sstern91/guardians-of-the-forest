import React, { useState } from 'react';
import { Play, RotateCcw, Sparkles, Trophy, BookOpen } from 'lucide-react';
import { DIFFICULTIES } from '../game/boardData';
import { DifficultyId } from '../game/types';

interface TitleScreenProps {
  hasSavedGame: boolean;
  highScore: number;
  onStartNew: (difficulty: DifficultyId) => void;
  onResume: () => void;
  onOpenRules: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSavedGame,
  highScore,
  onStartNew,
  onResume,
  onOpenRules,
}) => {
  const [selectedDiff, setSelectedDiff] = useState<DifficultyId>('standard');

  return (
    <div className="title-screen">
      <div className="title-grid">
        <div className="title-cover-wrap">
          <img
            src="./assets/titel.webp"
            alt="Guardians of the Forest – Bär & Hase: Kampf gegen die Schattenhexe"
            className="title-cover-img"
          />
        </div>

        <div className="title-info">
          <h1>Guardians of the Forest</h1>
          <p className="title-subtitle">
            Bär &amp; Hase – Kampf gegen die Schattenhexe · Solo-Edition
          </p>

          <blockquote className="title-story">
            Die Schattenhexe hat die drei Mondkristalle gestohlen, im Wald versteckt und das
            Herz des Waldes verdunkelt. Führe den starken Bären und den flinken Hasen durch den
            Flüsterwald, das Pilzdorf, den Kristallsee, den Drachenberg und das Schattenmoor,
            birg alle drei Kristalle und bestehe die drei Final-Prüfungen – bevor die
            Schattenhexe gewinnt!
          </blockquote>

          <div className="difficulty-list" role="radiogroup" aria-label="Schwierigkeitsgrad">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`difficulty-btn ${selectedDiff === d.id ? 'active' : ''}`}
                onClick={() => setSelectedDiff(d.id)}
              >
                <strong>{d.name}</strong>
                <span>{d.subtitle}</span>
              </button>
            ))}
          </div>

          <div className="title-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onStartNew(selectedDiff)}
            >
              <Play size={18} />
              Neues Solo-Abenteuer starten
            </button>

            {hasSavedGame && (
              <button type="button" className="btn-secondary" onClick={onResume}>
                <RotateCcw size={16} />
                Gespeichertes Spiel fortsetzen
              </button>
            )}

            <button type="button" className="btn-secondary" onClick={onOpenRules}>
              <BookOpen size={16} />
              Spielanleitung
            </button>
          </div>

          {highScore > 0 && (
            <div className="highscore-pill">
              <Trophy size={15} />
              Bester Solo-Rekord: {highScore} Sterne
            </div>
          )}

          <p className="credit-line">
            <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Basierend auf dem Brettspiel „Guardians of the Forest“ von Helen Carstens (2026) ·
            Alle 30 Ereigniskarten, 12 Geheimziele &amp; 6 Wald-Gegenstände enthalten.
          </p>
        </div>
      </div>
    </div>
  );
};
