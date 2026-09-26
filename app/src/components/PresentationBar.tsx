/**
 * Mode présentation : le schéma occupe l'écran, les commandes se réduisent au transport et au compteur.
 * Échap ou le bouton « Quitter » rendent la main ; Espace met en lecture ou en pause.
 */
import { useEffect } from 'react';
import type { PlaybackPrefs } from '../prefs';
import type { Playback } from '../usePlayback';
import type { Nav, ViewState } from '../App';
import { PlaybackBar } from './PlaybackBar';

export interface PresentationBarProps {
  playback: Playback;
  prefs: PlaybackPrefs;
  onPrefs: (patch: Partial<PlaybackPrefs>) => void;
  title: string;
  nav: Nav;
  onExit: () => void;
}

/**
 * Changer de vue sans sortir du plein écran.
 *
 * Devant une salle, quitter la présentation pour cliquer une commande puis y revenir coupe le propos.
 * Une lettre par vue, un chiffre par capacité — les dix capacités sont numérotées CS01 à CS10, donc
 * 1 à 9 puis 0, sans qu'aucune correspondance ne soit inventée.
 */
const VUES: Record<string, ViewState['view']> = { c: 'map', g: 'garanties', r: 'registre', p: 'phase0' };

export function PresentationBar({ playback, prefs, onPrefs, title, nav, onExit }: PresentationBarProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape') { e.preventDefault(); onExit(); return; }
      if (e.key === ' ') { e.preventDefault(); playback.toggle(); return; }
      // avancer d'une étape en parlant : le geste attendu devant une salle, et celui que produit
      // une télécommande de présentation (qui émet Page suivante / Page précédente).
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); playback.next(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); playback.prev(); return; }

      const vue = VUES[e.key.toLowerCase()];
      if (vue) { e.preventDefault(); nav({ view: vue }); return; }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const n = e.key === '0' ? 10 : Number(e.key);
        nav({ view: 'focus', cs: `CS${String(n).padStart(2, '0')}` });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit, playback, nav]);

  return (
    <div className="sd-present" role="group" aria-label="Mode présentation">
      <span className="sd-present-title">{title}</span>
      <span className="sd-present-keys" aria-hidden="true">
        <b>←</b> <b>→</b> étape · <b>C</b> carte · <b>G</b> garanties · <b>R</b> registre · <b>P</b> Phase 0 · <b>1</b>–<b>0</b> capacité
      </span>
      <PlaybackBar playback={playback} prefs={prefs} onPrefs={onPrefs} compact />
      <button type="button" onClick={onExit} title="Quitter le mode présentation (Échap)">Quitter</button>
    </div>
  );
}
