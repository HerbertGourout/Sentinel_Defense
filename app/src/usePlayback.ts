/**
 * Déroulé d'un schéma dans le temps : c'est la seule pièce qui lit une horloge.
 * Le découpage en étapes (graph/reveal.ts) et les bornes de vitesse (prefs.ts) restent purs et testés.
 *
 * Deux régimes distincts :
 *  — la **révélation progressive**, pilotée par l'utilisateur, au rythme qu'il choisit ;
 *  — l'**entrée en scène**, une passe rapide et automatique à l'ouverture d'une vue, qui utilise le
 *    même découpage. Elle ne modifie aucune préférence et s'efface dès qu'elle est finie.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Layout } from './graph/layout';
import { buildRevealSteps, revealAll, revealedAt, type Revealed, type RevealStep } from './graph/reveal';
import type { PlaybackPrefs } from './prefs';

/** Rythme de l'entrée en scène : assez vif pour ne pas faire attendre, assez lent pour être vu. */
const INTRO_MS = 52;
/** Au-delà, l'entrée en scène durerait trop longtemps : le schéma s'affiche d'un coup. */
const INTRO_MAX_STEPS = 90;

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export interface Playback {
  steps: RevealStep[];
  /** étape courante : -1 = schéma vide, steps.length - 1 = schéma complet */
  index: number;
  total: number;
  playing: boolean;
  /** vrai pendant l'entrée en scène automatique */
  intro: boolean;
  revealed: Revealed;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  next: () => void;
  prev: () => void;
  replay: () => void;
}

export function usePlayback(layout: Layout, prefs: PlaybackPrefs): Playback {
  const steps = useMemo(() => buildRevealSteps(layout), [layout]);
  const total = steps.length;
  const [index, setIndex] = useState(total - 1);
  const [playing, setPlaying] = useState(false);
  const [intro, setIntro] = useState(false);

  // changement de vue (ou de sens de lecture) : entrée en scène, ou état voulu par les préférences
  useEffect(() => {
    if (prefs.showAll) {
      if (prefersReducedMotion() || steps.length > INTRO_MAX_STEPS) {
        setIntro(false); setIndex(steps.length - 1); setPlaying(false);
        return;
      }
      setIntro(true); setIndex(-1); setPlaying(true);
      return;
    }
    setIntro(false);
    setIndex(prefs.autoplay ? -1 : steps.length - 1);
    setPlaying(prefs.autoplay);
  }, [steps, prefs.showAll, prefs.autoplay]);

  // avance automatique ; l'animation s'arrête d'elle-même à la dernière étape
  useEffect(() => {
    if (!playing) return;
    if (index >= total - 1) { setPlaying(false); setIntro(false); return; }
    const t = setTimeout(() => setIndex(i => Math.min(i + 1, total - 1)), intro ? INTRO_MS : prefs.speedMs);
    return () => clearTimeout(t);
  }, [playing, index, total, prefs.speedMs, intro]);

  // toute action de l'utilisateur interrompt l'entrée en scène
  const stopIntro = useCallback(() => setIntro(false), []);
  const play = useCallback(() => { stopIntro(); setPlaying(true); }, [stopIntro]);
  const pause = useCallback(() => { stopIntro(); setPlaying(false); }, [stopIntro]);
  const toggle = useCallback(() => { stopIntro(); setPlaying(p => !p); }, [stopIntro]);
  const reset = useCallback(() => { stopIntro(); setPlaying(false); setIndex(-1); }, [stopIntro]);
  const next = useCallback(() => { stopIntro(); setPlaying(false); setIndex(i => Math.min(i + 1, total - 1)); }, [stopIntro, total]);
  const prev = useCallback(() => { stopIntro(); setPlaying(false); setIndex(i => Math.max(i - 1, -1)); }, [stopIntro]);
  const replay = useCallback(() => { stopIntro(); setIndex(-1); setPlaying(true); }, [stopIntro]);

  const revealed = useMemo(
    () => (prefs.showAll && !intro ? revealAll(layout) : revealedAt(steps, index)),
    [prefs.showAll, intro, layout, steps, index],
  );

  return { steps, index, total, playing, intro, revealed, play, pause, toggle, reset, next, prev, replay };
}
