/**
 * Mode présentation : le schéma occupe l'écran, les commandes se réduisent au transport et au compteur.
 * Échap ou le bouton « Quitter » rendent la main ; Espace met en lecture ou en pause.
 */
import { useEffect } from 'react';
import type { PlaybackPrefs } from '../prefs';
import type { Playback } from '../usePlayback';
import { PlaybackBar } from './PlaybackBar';

export interface PresentationBarProps {
  playback: Playback;
  prefs: PlaybackPrefs;
  onPrefs: (patch: Partial<PlaybackPrefs>) => void;
  title: string;
  onExit: () => void;
}

export function PresentationBar({ playback, prefs, onPrefs, title, onExit }: PresentationBarProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'Escape') { e.preventDefault(); onExit(); return; }
      if (e.key === ' ') { e.preventDefault(); playback.toggle(); return; }
      // avancer d'une étape en parlant : le geste attendu devant une salle, et celui que produit
      // une télécommande de présentation (qui émet Page suivante / Page précédente).
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); playback.next(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); playback.prev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit, playback]);

  return (
    <div className="sd-present" role="group" aria-label="Mode présentation">
      <span className="sd-present-title">{title}</span>
      <PlaybackBar playback={playback} prefs={prefs} onPrefs={onPrefs} compact />
      <button type="button" onClick={onExit} title="Quitter le mode présentation (Échap)">Quitter</button>
    </div>
  );
}
