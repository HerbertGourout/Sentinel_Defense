/**
 * Déroulé d'un schéma dans le temps : c'est la seule pièce qui lit une horloge.
 * Le découpage en étapes (graph/reveal.ts) et les bornes de vitesse (prefs.ts) restent purs et testés.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Layout } from './graph/layout';
import { buildRevealSteps, revealAll, revealedAt, type Revealed, type RevealStep } from './graph/reveal';
import type { PlaybackPrefs } from './prefs';

export interface Playback {
  steps: RevealStep[];
  /** étape courante : -1 = schéma vide, steps.length - 1 = schéma complet */
  index: number;
  total: number;
  playing: boolean;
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

  // changement de vue (ou de sens de lecture) : on repart de l'état voulu par les préférences
  useEffect(() => {
    if (prefs.showAll) { setIndex(steps.length - 1); setPlaying(false); return; }
    setIndex(prefs.autoplay ? -1 : steps.length - 1);
    setPlaying(prefs.autoplay);
  }, [steps, prefs.showAll, prefs.autoplay]);

  // avance automatique ; l'animation s'arrête d'elle-même à la dernière étape
  useEffect(() => {
    if (!playing || prefs.showAll) return;
    if (index >= total - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setIndex(i => Math.min(i + 1, total - 1)), prefs.speedMs);
    return () => clearTimeout(t);
  }, [playing, index, total, prefs.speedMs, prefs.showAll]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => setPlaying(p => !p), []);
  const reset = useCallback(() => { setPlaying(false); setIndex(-1); }, []);
  const next = useCallback(() => { setPlaying(false); setIndex(i => Math.min(i + 1, total - 1)); }, [total]);
  const prev = useCallback(() => { setPlaying(false); setIndex(i => Math.max(i - 1, -1)); }, []);
  const replay = useCallback(() => { setIndex(-1); setPlaying(true); }, []);

  const revealed = useMemo(
    () => (prefs.showAll ? revealAll(layout) : revealedAt(steps, index)),
    [prefs.showAll, layout, steps, index],
  );

  return { steps, index, total, playing, revealed, play, pause, toggle, reset, next, prev, replay };
}
