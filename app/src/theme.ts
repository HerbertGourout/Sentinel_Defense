/**
 * Charte SENTINEL DEFENSE.
 *
 * `PALETTES.charte` reprend exactement les couleurs de corpus/archi/charte.js (documents Word et SVG) :
 * c'est la référence, elle ne change pas. `PALETTES.sombre` en est une transposition pour écran sombre,
 * qui conserve la teinte de chaque famille — gris cœur de mission, vert habilitant, rouge gouvernance,
 * ocre apprentissage, orange services, violet liens, bleu contrôle humain.
 *
 * `C` est la façade utilisée par les composants : ses valeurs sont des variables CSS, de sorte qu'un
 * changement de thème se fait par `data-theme` sur la racine, sans remonter la couleur dans l'état React.
 * Les rendus hors navigateur (export SVG, aperçus) lisent `PALETTES[mode]`, qui porte les valeurs réelles.
 */
import type { ThemeMode } from './graph/viewOptions';

export interface Palette { fill: string; stroke: string; badge: string; band: string }
export interface Colors {
  /** texte principal, texte courant, texte secondaire, texte atténué */
  ink: string; ink2: string; muted: string; muted2: string;
  /** filets, texte posé sur un aplat coloré, fond des boîtes et des étiquettes, fond de la page, accent */
  line: string; white: string; surface: string; bg: string; accent: string;
  core: Palette; habil: Palette; gov: Palette; learn: Palette;
  sentinel: Palette; link: Palette; decision: Palette; human: Palette;
}

export const PALETTE_KEYS = ['core', 'habil', 'gov', 'learn', 'sentinel', 'link', 'decision', 'human'] as const;

export const PALETTES: Record<ThemeMode, Colors> = {
  charte: {
    ink: '#0B1220', ink2: '#1F2937', muted: '#64748B', muted2: '#94A3B8',
    line: '#D8DEE6', white: '#FFFFFF', surface: '#FFFFFF', bg: '#F3F5F8', accent: '#B45F06',
    core: { fill: '#EEF2F5', stroke: '#566573', badge: '#566573', band: '#E2E8EE' },
    habil: { fill: '#D9EAD3', stroke: '#38761D', badge: '#2F6B23', band: '#DCEFD9' },
    gov: { fill: '#F4DDD8', stroke: '#990000', badge: '#8C0000', band: '#F4DDD8' },
    learn: { fill: '#FBF0C4', stroke: '#A16207', badge: '#A16207', band: '#FBF0C4' },
    sentinel: { fill: '#FCE5CD', stroke: '#B45F06', badge: '#B45F06', band: '#FCE5CD' },
    link: { fill: '#D9D2E9', stroke: '#674EA7', badge: '#674EA7', band: '#E5D6F1' },
    decision: { fill: '#FFF7D6', stroke: '#A16207', badge: '#A16207', band: '#FBF0C4' },
    human: { fill: '#E8F0FE', stroke: '#1F4E79', badge: '#1F4E79', band: '#DCE6F2' },
  },
  sombre: {
    ink: '#E7ECF3', ink2: '#D3DBE6', muted: '#93A2B5', muted2: '#6E7D90',
    line: '#2B3648', white: '#F7F9FC', surface: '#161E2B', bg: '#0D131D', accent: '#E08A3C',
    core: { fill: '#1B2434', stroke: '#8FA3B8', badge: '#5B7086', band: '#202B3D' },
    habil: { fill: '#16301B', stroke: '#6FBF52', badge: '#3E8C2B', band: '#1B3A20' },
    gov: { fill: '#3A1A18', stroke: '#E06A62', badge: '#A33A33', band: '#3A1A18' },
    learn: { fill: '#332810', stroke: '#E0B347', badge: '#A97C1F', band: '#332810' },
    sentinel: { fill: '#3A2411', stroke: '#E08A3C', badge: '#B4671A', band: '#3A2411' },
    link: { fill: '#241F38', stroke: '#A48BE0', badge: '#7B63C4', band: '#2A2340' },
    decision: { fill: '#3B2F10', stroke: '#E0B347', badge: '#A97C1F', band: '#332810' },
    human: { fill: '#14263A', stroke: '#6FA8DC', badge: '#2E6DA4', band: '#182C42' },
  },
};

const SCALARS = ['ink', 'ink2', 'muted', 'muted2', 'line', 'white', 'surface', 'bg', 'accent'] as const;
const v = (name: string) => `var(--sd-${name})`;
const varPalette = (key: string): Palette => ({
  fill: v(`${key}-fill`), stroke: v(`${key}-stroke`), badge: v(`${key}-badge`), band: v(`${key}-band`),
});

/** Couleurs à utiliser dans le DOM : des variables CSS, résolues selon `data-theme`. */
export const C: Colors = {
  ...(Object.fromEntries(SCALARS.map(k => [k, v(k)])) as Record<(typeof SCALARS)[number], string>),
  ...(Object.fromEntries(PALETTE_KEYS.map(k => [k, varPalette(k)])) as Record<(typeof PALETTE_KEYS)[number], Palette>),
};

/** Bloc CSS déclarant les variables des deux thèmes, dérivé de PALETTES (une seule source de vérité). */
export function cssVariables(): string {
  const block = (colors: Colors) => [
    ...SCALARS.map(k => `--sd-${k}: ${colors[k]};`),
    ...PALETTE_KEYS.flatMap(k => (['fill', 'stroke', 'badge', 'band'] as const).map(p => `--sd-${k}-${p}: ${colors[k][p]};`)),
  ].join(' ');
  return `:root { ${block(PALETTES.charte)} color-scheme: light; }\n`
    + `:root[data-theme="sombre"] { ${block(PALETTES.sombre)} color-scheme: dark; }`;
}

/** Palette d'une capacité : CS03 habilitante (vert), CS09 gouvernance (rouge), CS10 apprentissage (ocre), sinon cœur de mission. */
export const csPalette = (id: string, colors: Colors = C): Palette =>
  id === 'CS03' ? colors.habil : id === 'CS09' ? colors.gov : id === 'CS10' ? colors.learn : colors.core;
export const csOf = (id: string): string => (id.match(/^CS\d\d/)?.[0] ?? '');
