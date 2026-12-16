import React, { useState } from 'react';
import { X } from 'lucide-react';
import { FIELD_TYPE_INFO } from '../game/boardData';

interface RulesModalProps {
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'overview' | 'fields' | 'finale'>('overview');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <h2 className="modal-title" style={{ margin: 0 }}>
            Spielanleitung – Bär &amp; Hase: Im Schatten der Hexe
          </h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} /> Schließen
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            className={`choice-btn ${tab === 'overview' ? 'selected' : ''}`}
            onClick={() => setTab('overview')}
          >
            Zugablauf &amp; Figuren
          </button>
          <button
            type="button"
            className={`choice-btn ${tab === 'fields' ? 'selected' : ''}`}
            onClick={() => setTab('fields')}
          >
            Feldsymbole &amp; Aktionen
          </button>
          <button
            type="button"
            className={`choice-btn ${tab === 'finale' ? 'selected' : ''}`}
            onClick={() => setTab('finale')}
          >
            Finale, Leben &amp; Solo-Wertung
          </button>
        </div>

        {tab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div className="card-artwork-frame">
              <img src="./assets/cards/card_57.webp" alt="Übersichtskarte" />
            </div>
            <div className="card-artwork-frame">
              <img src="./assets/cards/card_53.webp" alt="Der Bär" />
            </div>
            <div className="card-artwork-frame">
              <img src="./assets/cards/card_55.webp" alt="Der Hase" />
            </div>
          </div>
        )}

        {tab === 'fields' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <h4 style={{ color: 'var(--gold)', marginTop: 0 }}>Feldsymbole</h4>
              {(['stein', 'ereignis', 'schatzkiste', 'schattengefahr', 'zaubertrank', 'kristall', 'herzfeld'] as const).map(
                (t) => (
                  <p key={t} style={{ margin: '6px 0', fontSize: '0.88rem', lineHeight: 1.45 }}>
                    <strong style={{ color: FIELD_TYPE_INFO[t].color }}>
                      {FIELD_TYPE_INFO[t].name}:
                    </strong>{' '}
                    {FIELD_TYPE_INFO[t].description}
                  </p>
                )
              )}
              <p style={{ margin: '8px 0', fontSize: '0.88rem', lineHeight: 1.45 }}>
                <strong style={{ color: '#fbbf24' }}>Baumstämme:</strong> Läuft der Bär über einen
                Baumstamm, räumt er ihn dauerhaft aus dem Weg. Der Hase kann blockierte Baumstämme
                nicht überqueren.
              </p>
            </div>
            <div>
              <h4 style={{ color: 'var(--gold)', marginTop: 0 }}>Die 5 Aktionen</h4>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>Suchen:</strong> Würfle 4–6 und nimm 1 Waldmünze.
              </p>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>Ausruhen:</strong> Stelle 1 verlorenes Lebensherz wieder her (max. 3).
              </p>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>Handeln:</strong> Kaufe im Pilzdorf (Felder 10–14) 1 Wald-Gegenstandskarte
                beim Waldhändler. Jede Karte gibt es nur einmal!
              </p>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>Helfen:</strong> Wenn Bär &amp; Hase auf demselben Feld stehen, gib der
                anderen Figur 1 Waldmünze oder heile 1 Herz.
              </p>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
                <strong>Erkunden:</strong> Ziehe eine Ereigniskarte und führe sie aus.
              </p>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 12 }}>
                <strong>Gegenstände:</strong> Beliebig viele passende Wald-Gegenstandskarten dürfen
                im richtigen Moment eingesetzt werden und werden nach Gebrauch abgelegt.
              </p>
            </div>
          </div>
        )}

        {tab === 'finale' && (
          <div style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>
            <h4 style={{ color: 'var(--gold)', marginTop: 0 }}>Das Finale im Herz des Waldes</h4>
            <p>
              Sobald alle <strong>3 Mondkristalle</strong> (Felder 12, 19 und 33) geborgen wurden,
              dürfen Bär und Hase über die angrenzenden Knotenpunkte (3, 7, 13, 21, 28, 31) ins{' '}
              <strong>Herz des Waldes</strong> ziehen. Dort müssen drei Prüfungen in beliebiger
              Reihenfolge bestanden werden –{' '}
              <strong>jede Figur muss mindestens eine Prüfung bestehen!</strong>
            </p>
            <ul>
              <li>
                <strong>1. Die Wurzeln öffnen:</strong> Kräftetest gegen 7.
              </li>
              <li>
                <strong>2. Den Hexenzauber brechen:</strong> Geschicklichkeitstest gegen 7.
              </li>
              <li>
                <strong>3. Mondkristalle einsetzen:</strong> Gemeinsam 3 Waldmünzen abgeben und 4
                oder höher würfeln.
              </li>
            </ul>
            <p>
              Bei einem Fehlschlag verliert die aktive Figur 1 Lebensherz und ihr dürft es später
              erneut versuchen.
            </p>

            <h4 style={{ color: 'var(--gold)' }}>Leben, Schatten &amp; Niederlage</h4>
            <p>
              Sinkt eine Figur auf <strong>0 Herzen</strong>, kehrt sie sofort nach „Zuhause“ zurück,
              erhält wieder 2 Herzen, verliert ihren nächsten Zug und 1 Waldmünze (falls vorhanden).
              Verlieren beide Figuren gleichzeitig alle Herzen oder erreicht die Schattenhexe am
              Rundenende das letzte Feld (Standard: Feld 8), gewinnt die Dunkelheit.
            </p>

            <h4 style={{ color: 'var(--gold)' }}>Solo-Wertung &amp; Geheimziele</h4>
            <p>
              Im Solo-Modus steuerst du Bär und Hase gemeinsam und verfolgst beide gezogenen
              Geheimziele („Mein Geheimnis“). Bei einem Sieg erhältst du für jedes erfüllte
              Geheimziel <strong>+3 Bonus-Sterne</strong> zu euren gesammelten Sternen!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
