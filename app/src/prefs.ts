/**
 * Préférences d'affichage de l'explorateur, conservées dans le navigateur.
 *
 * Elles ne portent **aucune donnée du corpus** : uniquement la façon dont l'utilisateur regarde le
 * schéma (partage de l'espace, sens de lecture, tracé, thème, rythme de la révélation). Le graphe reste
 * la seule source de ce qui est affiché.
 *
 * Frontière avec `route.ts`, à tenir : ici la **façon de regarder**, persistée dans le navigateur et
 * jamais dans l'URL ; là-bas **ce qu'on regarde**, dans l'adresse et jamais persisté. Un lien collé doit
 * s'ouvrir sur la même vue chez son destinataire, avec les préférences de celui-ci.
 *
 * `mergePrefs` est pure et testée : elle valide ce qui a été relu et retombe sur les valeurs par défaut
 * champ par champ, de sorte qu'un stockage corrompu ou d'une version antérieure ne casse rien.
 */
import { DEFAULT_SPLIT, isSplitState, type SplitState } from './split';
import { DEFAULT_OPTIONS, type Curve, type Direction, type ThemeMode, type ViewOptions } from './graph/viewOptions';

export interface PlaybackPrefs {
  /** durée d'une étape en millisecondes : 3000 (lent) à 200 (rapide) */
  speedMs: number;
  /** dérouler automatiquement à l'ouverture d'une vue */
  autoplay: boolean;
  /** afficher le schéma entier, sans révélation progressive */
  showAll: boolean;
}

export interface Prefs { split: SplitState; view: ViewOptions; playback: PlaybackPrefs }

export const SPEED_MIN_MS = 200, SPEED_MAX_MS = 3000, SPEED_NORMAL_MS = 1000;
export const DEFAULT_PLAYBACK: PlaybackPrefs = { speedMs: SPEED_NORMAL_MS, autoplay: false, showAll: true };
export const DEFAULT_PREFS: Prefs = { split: DEFAULT_SPLIT, view: DEFAULT_OPTIONS, playback: DEFAULT_PLAYBACK };

/** « 1.0x » à la vitesse normale, « 5.0x » au plus rapide : un multiplicateur se lit mieux qu'un délai. */
export const speedLabel = (ms: number): string => `${(SPEED_NORMAL_MS / ms).toFixed(1)}x`;

const DIRECTIONS = ['TB', 'LR', 'RL', 'BT'];
const CURVES = ['linear', 'basis', 'cardinal', 'step'];
const THEMES = ['charte', 'sombre'];
const num = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);
const oneOf = <T extends string>(v: unknown, allowed: string[], fallback: T): T =>
  (typeof v === 'string' && allowed.includes(v) ? (v as T) : fallback);

/** Valide et complète des préférences relues, champ par champ. */
export function mergePrefs(raw: unknown): Prefs {
  const r = (raw ?? {}) as Partial<Record<keyof Prefs, unknown>>;
  const view = (r.view ?? {}) as Partial<Record<keyof ViewOptions, unknown>>;
  const playback = (r.playback ?? {}) as Partial<Record<keyof PlaybackPrefs, unknown>>;
  return {
    split: isSplitState(r.split) ? { ...r.split, ratio: num(r.split.ratio, 0, 1, DEFAULT_SPLIT.ratio) } : DEFAULT_SPLIT,
    view: {
      direction: view.direction === null || view.direction === undefined ? null
        : oneOf<Direction>(view.direction, DIRECTIONS, 'TB'),
      curve: oneOf<Curve>(view.curve, CURVES, DEFAULT_OPTIONS.curve),
      theme: oneOf<ThemeMode>(view.theme, THEMES, DEFAULT_OPTIONS.theme),
    },
    playback: {
      speedMs: num(playback.speedMs, SPEED_MIN_MS, SPEED_MAX_MS, DEFAULT_PLAYBACK.speedMs),
      autoplay: bool(playback.autoplay, DEFAULT_PLAYBACK.autoplay),
      showAll: bool(playback.showAll, DEFAULT_PLAYBACK.showAll),
    },
  };
}

const KEY = 'sentinel.blueprint.prefs.v1';

/** Relecture tolérante : un stockage indisponible (navigation privée) ou illisible rend les valeurs par défaut. */
export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    return mergePrefs(raw ? JSON.parse(raw) : null);
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // stockage refusé : les préférences valent pour la session, l'explorateur fonctionne sans
  }
}
