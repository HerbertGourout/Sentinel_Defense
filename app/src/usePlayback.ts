/**
 * Déroulé d'un schéma dans le temps : c'est la seule pièce qui lit une horloge.
 * Le découpage en étapes (graph/reveal.ts) et les bornes de vitesse (prefs.ts) restent purs et testés.
 *
 * Deux régimes distincts :
 *  — la **révélation progressive**, pilotée par l'utilisateur, au rythme qu'il choisit ;
 *  — l'**entrée en scène**, une passe rapide et automatique à l'ouverture d'une vue, qui utilise le
 *    même découpage. Elle ne modifie aucune préférence et s'efface dès qu'elle est finie.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  /** aller directement à une étape (un chapitre de la Phase 0, depuis le rail) */
  goTo: (i: number) => void;
}

export function usePlayback(layout: Layout, prefs: PlaybackPrefs, onPrefs?: (p: Partial<PlaybackPrefs>) => void): Playback {
  const steps = useMemo(() => buildRevealSteps(layout), [layout]);
  const total = steps.length;
  const [index, setIndex] = useState(total - 1);
  const [playing, setPlaying] = useState(false);
  const [intro, setIntro] = useState(false);
  // vrai quand « Tout » vient d'être décoché par une commande de transport, et non par l'utilisateur :
  // l'effet de changement de vue ne doit alors pas repositionner l'étape courante.
  const transport = useRef(false);

  /**
   * Prendre la main sur la lecture décoche « Tout ».
   *
   * Sans cela, `revealed` renvoyait le schéma entier quoi que fasse l'étape courante : en présentation,
   * la flèche gauche et la barre d'espace changeaient l'index sans rien changer à l'écran. La case
   * suit maintenant ce qui est réellement affiché, au lieu de le contredire.
   */
  const prendreLaMain = useCallback(() => {
    if (!prefs.showAll || !onPrefs) return;
    transport.current = true;
    onPrefs({ showAll: false });
  }, [prefs.showAll, onPrefs]);

  // Une vue découpée en chapitres (la Phase 0) ne s'affiche jamais d'un seul coup : elle s'ouvre sur
  // son premier chapitre, et chaque pas en ajoute un. Afficher tout le calendrier à l'ouverture
  // obligeait à le réduire au point qu'on ne lisait plus rien. « Tout » reste à portée pour la vue
  // d'ensemble ; il est décoché ici comme le ferait une commande de transport.
  const chapitres = !!layout.chapters?.length;
  // étapes de la dernière ouverture : distingue un changement de vue d'un simple clic sur « Tout »
  const ouvertes = useRef<RevealStep[] | null>(null);

  // changement de vue (ou de sens de lecture) : entrée en scène, ou état voulu par les préférences
  useEffect(() => {
    const nouvelleVue = ouvertes.current !== steps;
    ouvertes.current = steps;
    if (chapitres) {
      // le drapeau ne doit pas survivre à cette vue : il empêcherait l'entrée en scène de la suivante
      transport.current = false;
      // cocher ou décocher « Tout » dans une vue en chapitres ne la remet pas au début
      if (!nouvelleVue) return;
      setIntro(false); setPlaying(false); setIndex(0);
      if (prefs.showAll) onPrefs?.({ showAll: false });
      return;
    }
    if (transport.current) { transport.current = false; return; }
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
  }, [steps, prefs.showAll, prefs.autoplay, chapitres]);

  // avance automatique ; l'animation s'arrête d'elle-même à la dernière étape
  useEffect(() => {
    if (!playing) return;
    if (index >= total - 1) { setPlaying(false); setIntro(false); return; }
    const t = setTimeout(() => setIndex(i => Math.min(i + 1, total - 1)), intro ? INTRO_MS : prefs.speedMs);
    return () => clearTimeout(t);
  }, [playing, index, total, prefs.speedMs, intro]);

  // toute action de l'utilisateur interrompt l'entrée en scène et prend la main sur « Tout »
  const main = useCallback(() => { setIntro(false); prendreLaMain(); }, [prendreLaMain]);
  const play = useCallback(() => { main(); setPlaying(true); }, [main]);
  const pause = useCallback(() => { main(); setPlaying(false); }, [main]);
  const toggle = useCallback(() => { main(); setPlaying(p => !p); }, [main]);
  const reset = useCallback(() => { main(); setPlaying(false); setIndex(-1); }, [main]);
  const next = useCallback(() => { main(); setPlaying(false); setIndex(i => Math.min(i + 1, total - 1)); }, [main, total]);
  const prev = useCallback(() => { main(); setPlaying(false); setIndex(i => Math.max(i - 1, -1)); }, [main]);
  const replay = useCallback(() => { main(); setIndex(-1); setPlaying(true); }, [main]);
  const goTo = useCallback((i: number) => { main(); setPlaying(false); setIndex(Math.max(-1, Math.min(i, total - 1))); }, [main, total]);

  const revealed = useMemo(
    () => (prefs.showAll && !intro ? revealAll(layout) : revealedAt(steps, index)),
    [prefs.showAll, intro, layout, steps, index],
  );

  return { steps, index, total, playing, intro, revealed, play, pause, toggle, reset, next, prev, replay, goTo };
}
