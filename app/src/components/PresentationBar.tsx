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
      if (e.key === 'Escape') { e.preventDefault(); onExit(); return; }
      if (e.key === ' ' && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); playback.toggle(); }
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
