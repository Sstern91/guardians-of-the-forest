import React, { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = Boolean((window.navigator as { standalone?: boolean }).standalone);
  return Boolean(mq || iosStandalone);
}

function detectPlatform(): 'ios' | 'android' | 'other' {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

export const InstallAppButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [platform] = useState<'ios' | 'android' | 'other'>(() => detectPlatform());

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowHelpModal(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowHelpModal(true);
  };

  return (
    <>
      <button
        type="button"
        className="btn-secondary install-app-btn"
        onClick={handleClick}
        title="Guardians of the Forest als App auf Android, iOS oder PC installieren"
      >
        <Download size={15} />
        App installieren
      </button>

      {showHelpModal && (
        <div className="modal-backdrop" onClick={() => setShowHelpModal(false)}>
          <div
            className="modal-card"
            style={{ maxWidth: 480 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <h2 className="modal-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Smartphone size={20} /> Als App installieren
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowHelpModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="install-guide-preview">
              <img src="./icons/icon-192.png" alt="App-Icon" />
              <div>
                <strong>Guardians of the Forest</strong>
                <span>Startet im Vollbild wie eine echte App – auch offline nutzbar!</span>
              </div>
            </div>

            {platform === 'ios' ? (
              <div className="install-steps">
                <p style={{ margin: '0 0 8px', fontWeight: 700, color: 'var(--gold)' }}>
                  So installierst du die App auf iPhone &amp; iPad (Safari):
                </p>
                <ol>
                  <li>
                    Tippe unten in Safari auf das <strong>Teilen-Symbol</strong>{' '}
                    <Share size={14} style={{ verticalAlign: 'middle' }} />.
                  </li>
                  <li>
                    Scrolle kurz nach unten und wähle{' '}
                    <strong>„Zum Home-Bildschirm“</strong>{' '}
                    <PlusSquare size={14} style={{ verticalAlign: 'middle' }} />.
                  </li>
                  <li>
                    Tippe oben rechts auf <strong>„Hinzufügen“</strong> – fertig!
                  </li>
                </ol>
              </div>
            ) : (
              <div className="install-steps">
                <p style={{ margin: '0 0 8px', fontWeight: 700, color: 'var(--gold)' }}>
                  Auf Android (Chrome / Edge / Samsung Internet):
                </p>
                <ol>
                  <li>
                    Tippe oben rechts auf das <strong>Menü (⋮)</strong> deines Browsers.
                  </li>
                  <li>
                    Wähle <strong>„App installieren“</strong> oder{' '}
                    <strong>„Zum Startbildschirm hinzufügen“</strong>.
                  </li>
                </ol>
                <p style={{ margin: '12px 0 6px', fontWeight: 700, color: 'var(--emerald)' }}>
                  Auf iPhone &amp; iPad (Safari):
                </p>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Tippe auf <strong>Teilen</strong> <Share size={13} style={{ verticalAlign: 'middle' }} /> →{' '}
                  <strong>„Zum Home-Bildschirm“</strong> → <strong>„Hinzufügen“</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => setShowHelpModal(false)}
            >
              Verstanden
            </button>
          </div>
        </div>
      )}
    </>
  );
};
