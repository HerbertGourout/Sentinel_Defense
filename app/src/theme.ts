/**
 * Charte SENTINEL DEFENSE.
 *
 * **Les huit teintes métier ne changent pas.** `PALETTES.charte` reprend exactement les couleurs de
 * corpus/archi/charte.js (documents Word et SVG) : gris cœur de mission, vert habilitant, rouge
 * gouvernance, ocre apprentissage, orange services, violet liens, jaune décision, bleu contrôle humain.
 * `PALETTES.sombre` en est la transposition à teinte constante. Un lecteur qui passe du document à
 * l'écran retrouve la même sémantique.
 *
 * Ce qui a été modernisé, c'est **l'habillage** : surfaces à plusieurs niveaux, verre, profondeur,
 * lueur de sélection, anneaux de focus. C'est le parti des systèmes de visualisation sérieux — la
 * donnée garde sa sémantique, le châssis porte le style.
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
  /** filets, texte posé sur un aplat coloré, fond des boîtes, fond de la page, accent */
  line: string; white: string; surface: string; bg: string; accent: string;
  /** habillage : surface en relief, surface enfoncée, verre, filet discret, lueur, ombres, anneau de focus */
  raised: string; sunken: string; glass: string; hairline: string;
  glow: string; shadow1: string; shadow2: string; shadow3: string; ring: string;
  core: Palette; habil: Palette; gov: Palette; learn: Palette;
  sentinel: Palette; link: Palette; decision: Palette; human: Palette;
}

export const PALETTE_KEYS = ['core', 'habil', 'gov', 'learn', 'sentinel', 'link', 'decision', 'human'] as const;

export const PALETTES: Record<ThemeMode, Colors> = {
  charte: {
    ink: '#0B1220', ink2: '#1F2937', muted: '#64748B', muted2: '#94A3B8',
    line: '#D8DEE6', white: '#FFFFFF', surface: '#FFFFFF', bg: '#F3F5F8', accent: '#B45F06',
    raised: '#FFFFFF', sunken: '#E7ECF3', glass: 'rgba(255,255,255,.78)', hairline: 'rgba(11,18,32,.08)',
    glow: 'rgba(180,95,6,.22)',
    shadow1: '0 1px 2px rgba(11,18,32,.06), 0 1px 1px rgba(11,18,32,.04)',
    shadow2: '0 4px 12px rgba(11,18,32,.08), 0 1px 3px rgba(11,18,32,.06)',
    shadow3: '0 18px 44px rgba(11,18,32,.14), 0 4px 12px rgba(11,18,32,.08)',
    ring: 'rgba(180,95,6,.45)',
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
    ink: '#EDF1F8', ink2: '#D6DEEA', muted: '#93A1B5', muted2: '#6B7A90',
    line: '#27303F', white: '#F8FAFD', surface: '#121A25', bg: '#080C13', accent: '#E8944A',
    raised: '#18212E', sunken: '#0C1219', glass: 'rgba(22,30,42,.72)', hairline: 'rgba(237,241,248,.07)',
    glow: 'rgba(232,148,74,.28)',
    shadow1: '0 1px 2px rgba(0,0,0,.44)',
    shadow2: '0 6px 18px rgba(0,0,0,.46), 0 2px 5px rgba(0,0,0,.34)',
    shadow3: '0 24px 60px rgba(0,0,0,.58), 0 6px 18px rgba(0,0,0,.42)',
    ring: 'rgba(232,148,74,.55)',
    core: { fill: '#1C2634', stroke: '#93A8BE', badge: '#5D7288', band: '#222E3F' },
    habil: { fill: '#16321C', stroke: '#79C95B', badge: '#3F8F2C', band: '#1C3C22' },
    gov: { fill: '#3C1A18', stroke: '#E9756C', badge: '#A83C34', band: '#3C1A18' },
    learn: { fill: '#352910', stroke: '#E6B94C', badge: '#AC7F20', band: '#352910' },
    sentinel: { fill: '#3C2511', stroke: '#E8944A', badge: '#B86A1B', band: '#3C2511' },
    link: { fill: '#26203A', stroke: '#AB92E6', badge: '#7F66C9', band: '#2C2442' },
    decision: { fill: '#3E3111', stroke: '#E6B94C', badge: '#AC7F20', band: '#352910' },
    human: { fill: '#13273C', stroke: '#76AFE2', badge: '#3172A9', band: '#182E45' },
  },
};

const SCALARS = ['ink', 'ink2', 'muted', 'muted2', 'line', 'white', 'surface', 'bg', 'accent',
  'raised', 'sunken', 'glass', 'hairline', 'glow', 'shadow1', 'shadow2', 'shadow3', 'ring'] as const;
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
  // La charte est posée sur :root, le sombre est l'exception explicite. L'ordre compte : le tout
  // premier rendu, avant que les préférences ne soient lues, prend ce que porte `:root` — le poser sur
  // le thème par défaut supprime le clignotement au rafraîchissement.
  return `:root { ${block(PALETTES.charte)} color-scheme: light; }\n`
    + `:root[data-theme="sombre"] { ${block(PALETTES.sombre)} color-scheme: dark; }`;
}

/** Palette d'une capacité : CS03 habilitante (vert), CS09 gouvernance (rouge), CS10 apprentissage (ocre), sinon cœur de mission. */
export const csPalette = (id: string, colors: Colors = C): Palette =>
  id === 'CS03' ? colors.habil : id === 'CS09' ? colors.gov : id === 'CS10' ? colors.learn : colors.core;
export const csOf = (id: string): string => (id.match(/^CS\d\d/)?.[0] ?? '');

/**
 * Palette désignée par son nom, tel que les mises en page l'écrivent dans les données d'un nœud
 * (phases d'un workflow, natures du registre). C'est le seul point de résolution : le nom voyage dans
 * la couche pure, la couleur n'apparaît qu'au rendu — écran, mini-carte et export disent la même chose.
 */
export const paletteByName = (name: string, colors: Colors = C): Palette =>
  name === 'governance' || name === 'security' ? colors.gov
    : name === 'human' ? colors.human
    : name === 'decision' ? colors.decision
    : name === 'learn' ? colors.learn
    : name === 'link' ? colors.link
    : name === 'habil' ? colors.habil
    : colors.core;
