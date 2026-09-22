/**
 * Partage de l'espace entre le schéma et le panneau de détail — logique pure, sans React ni DOM,
 * testée dans test/ui.test.ts.
 *
 * `ratio` est la part occupée par le **schéma** (0 à 1). Les bornes sont exprimées en pixels pour que
 * les deux panneaux restent utilisables quelle que soit la taille de la fenêtre.
 */

export type PaneMode = 'both' | 'canvas' | 'text';
export interface SplitState { ratio: number; mode: PaneMode }

/** Un panneau ne descend jamais sous cette largeur, et n'occupe jamais plus de 80 % de l'espace. */
export const MIN_PANE_PX = 200;
export const MAX_FRACTION = 0.8;
/** Sous cette largeur, les deux panneaux se superposent verticalement (mobile, tablette en portrait). */
export const STACK_BELOW_PX = 900;

/** La scène domine à l'ouverture : le panneau est vide tant que rien n'est sélectionné. */
export const DEFAULT_SPLIT: SplitState = { ratio: 0.66, mode: 'both' };

export const isSplitState = (v: unknown): v is SplitState => {
  const s = v as SplitState;
  return !!s && typeof s.ratio === 'number' && Number.isFinite(s.ratio)
    && (s.mode === 'both' || s.mode === 'canvas' || s.mode === 'text');
};

/** Disposition : côte à côte sur grand écran, l'un au-dessus de l'autre en dessous de STACK_BELOW_PX. */
export const orientationFor = (width: number): 'row' | 'column' => (width < STACK_BELOW_PX ? 'column' : 'row');

/**
 * Ramène un ratio dans les limites autorisées pour un conteneur donné.
 * Si le conteneur est trop petit pour deux panneaux minimaux, le partage revient au milieu.
 */
export function clampRatio(ratio: number, containerPx: number): number {
  if (!Number.isFinite(ratio) || !Number.isFinite(containerPx) || containerPx <= 0) return DEFAULT_SPLIT.ratio;
  if (containerPx < 2 * MIN_PANE_PX) return 0.5;
  const lo = Math.max(MIN_PANE_PX / containerPx, 1 - MAX_FRACTION);
  const hi = Math.min(1 - MIN_PANE_PX / containerPx, MAX_FRACTION);
  if (lo > hi) return 0.5;
  return Math.min(hi, Math.max(lo, ratio));
}

/** Ratio correspondant à la position du curseur pendant un glisser (coordonnée absolue). */
export function ratioFromPointer(pointerPx: number, containerStartPx: number, containerPx: number): number {
  return clampRatio((pointerPx - containerStartPx) / (containerPx || 1), containerPx);
}

/** Pas du clavier sur la poignée : 2 % de l'espace par appui sur une flèche. */
export const KEYBOARD_STEP = 0.02;

/** Taille des deux panneaux, en pourcentage, selon le mode d'affichage. */
export function paneSizes(state: SplitState, containerPx: number): { canvas: number; text: number } {
  if (state.mode === 'canvas') return { canvas: 100, text: 0 };
  if (state.mode === 'text') return { canvas: 0, text: 100 };
  const r = clampRatio(state.ratio, containerPx);
  return { canvas: r * 100, text: (1 - r) * 100 };
}

/** Bascule un panneau en plein écran, ou revient au partage si ce panneau y est déjà. */
export const togglePane = (state: SplitState, pane: Exclude<PaneMode, 'both'>): SplitState =>
  ({ ...state, mode: state.mode === pane ? 'both' : pane });
