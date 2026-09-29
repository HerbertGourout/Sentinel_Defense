/**
 * Phases d'un workflow lues comme des chapitres de lecture — couche pure, testée dans test/ui.test.ts.
 *
 * Les phases sont des nœuds du graphe (`Phase`, arête `HAS_PHASE`) : leur libellé, leur ordre et
 * l'étape qui les ancre viennent des configurations du corpus, rien n'est écrit ici. Ce module ne fait
 * que les regrouper avec leurs étapes et découper le libellé pour l'affichage.
 */
import type { LNode } from './layout';
import type { GraphIndex, Phase } from './types';
import { gateWindows, stepsOf } from './queries';
import { PH0_PALETTE } from './layout';

export interface PhaseCard {
  id: string;
  /** « Zone 1 », « Phase 2 »… tel que le corpus le nomme ; vide si le libellé ne suit pas ce format */
  rank: string;
  title: string;
  /** complément du libellé après le tiret cadratin (plage d'étapes, précision) ; peut être vide */
  detail: string;
  palette: string;
  /** étapes rattachées à la phase, dans l'ordre du workflow */
  steps: string[];
  order: number;
  /** nœud dont la largeur borne le cadrage du chapitre (Phase 0 : le bandeau du jalon) */
  clipTo?: string;
}

/**
 * « Zone 1 · Contrôle et confiance — étapes 8 à 11 » → rank, title, detail.
 * Tout libellé qui ne suit pas ce format est conservé entier comme titre : on n'invente pas de découpe.
 */
export function splitPhaseLabel(label: string): { rank: string; title: string; detail: string } {
  const m = label.match(/^([^·]+?)\s*·\s*(.+)$/);
  if (!m) return { rank: '', title: label.trim(), detail: '' };
  const rest = m[2];
  // séparateur entre le titre et son complément : « : » (ou « — », accepté aussi)
  const sep = rest.match(/\s(?::|—)\s/);
  const dash = sep ? sep.index! : -1;
  return {
    rank: m[1].trim(),
    title: (dash >= 0 ? rest.slice(0, dash) : rest).trim(),
    detail: dash >= 0 ? rest.slice(dash + sep![0].length).trim() : '',
  };
}

/** Phases d'un workflow, dans l'ordre, avec les étapes que chacune couvre. */
export function phaseCards(ix: GraphIndex, wfId: string): PhaseCard[] {
  const phases = (ix.out.get(wfId) ?? [])
    .filter(e => e.type === 'HAS_PHASE')
    .map(e => ix.byId.get(e.to))
    .filter((n): n is Phase => !!n && n.type === 'Phase')
    .sort((a, b) => a.order - b.order);
  const steps = stepsOf(ix, wfId);
  return phases.map(p => ({
    id: p.id,
    ...splitPhaseLabel(p.label),
    palette: p.palette,
    steps: steps.filter(s => s.zone === p.id).map(s => s.id),
    order: p.order,
  }));
}

/**
 * La Phase 0 lue en chapitres : un chapitre par jalon.
 *
 * Un chapitre couvre la fenêtre qui mène au jalon — du mois qui suit le jalon précédent au mois du
 * jalon — et rassemble le jalon, les livrables qu'il exige et les composantes qui **s'engagent** dans
 * cette fenêtre. C'est l'ordre de la révélation (le calendrier, de gauche à droite) : le chapitre
 * courant est donc toujours celui du dernier mois révélé. Le jalon vient en tête, c'est lui que
 * désigne un clic sur le chapitre. Les mois viennent du graphe, rien n'est écrit ici.
 */
export function gateCards(ix: GraphIndex): PhaseCard[] {
  return gateWindows(ix).map(f => {
    const g = f.gate, dash = g.label.indexOf(' - ');
    return {
      id: g.id,
      rank: dash >= 0 ? g.label.slice(0, dash) : '',
      title: dash >= 0 ? g.label.slice(dash + 3) : g.label,
      detail: f.fin > f.debut ? `M${f.debut}–M${f.fin}` : `M${f.fin}`,
      palette: PH0_PALETTE.gate,
      steps: [g.id, ...f.livrables.map(d => d.id), ...f.engagees.map(w => w.id)],
      order: g.order,
      // une composante longue déborde de la fenêtre : le cadrage s'en tient à la largeur du jalon
      clipTo: g.id,
    };
  });
}

/**
 * Phase à mettre en avant : celle de l'étape sélectionnée, sinon celle de la dernière étape révélée.
 * Renvoie une chaîne vide quand rien ne la désigne — on ne met pas une phase en avant par défaut.
 */
export function activePhase(cards: PhaseCard[], selectedId: string, revealed?: ReadonlySet<string>): string {
  const holding = (id: string) => cards.find(c => c.steps.includes(id))?.id ?? '';
  if (selectedId) {
    const byStep = holding(selectedId);
    if (byStep) return byStep;
    if (cards.some(c => c.id === selectedId)) return selectedId;
  }
  if (revealed) {
    for (let i = cards.length - 1; i >= 0; i--) {
      if (cards[i].steps.some(s => revealed.has(s))) return cards[i].id;
    }
  }
  return '';
}

/** Première étape d'une phase — cible du clic sur un chapitre. */
export const firstStepOf = (card: PhaseCard): string => card.steps[0] ?? '';

/**
 * Emprise d'un chapitre dans une mise en page : l'étiquette de la phase et les étapes qu'elle couvre.
 *
 * Elle sert à cadrer la scène sur un chapitre en mode présentation. Un flux de vingt étapes tient sur
 * plus de trois mille pixels de haut : ajusté d'un bloc à un écran de salle, son texte tombe à quatre
 * pixels. Cadré chapitre par chapitre, il redevient lisible — et c'est aussi ainsi qu'on le raconte.
 *
 * Renvoie `undefined` si la mise en page ne porte aucun nœud du chapitre : on ne cadre pas sur du vide.
 */
export interface Bounds { x: number; y: number; width: number; height: number }

/**
 * Bande libre réservée **au-dessus** d'un chapitre cadré, en fraction de sa hauteur.
 *
 * En présentation, la légende — le chapitre et l'étape qui vient d'apparaître — est posée en haut à
 * gauche de la scène. Mesuré sur les 39 étapes du flux `orientation` : sans réserve, la première
 * étape du chapitre et son bandeau de zone passaient sous elle à pleine opacité **38 fois sur 39**,
 * texte sur texte, illisibles l'un et l'autre.
 *
 * La réserve s'exprime en fraction parce que c'est ce qui est juste : `fitBounds` n'accepte qu'un
 * padding numérique et symétrique (`FitBoundsOptions.padding?: number`), donc la bande se réserve sur
 * l'emprise, pas sur le cadrage. Quand la hauteur est la dimension contraignante — le cas d'un
 * chapitre en colonne — le zoom vaut `H / (h · (1 + 2p))`, donc une bande de `L` pixels vaut
 * `L · h · (1 + 2p) / H` unités de mise en page : **proportionnelle à la hauteur du chapitre**. Avec
 * une légende de deux lignes dégagée (≈ 110 px), `p = 0,16` et une scène de ≈ 1 024 px, il vient
 * ≈ 0,14 ; on retient 0,18, marge de sécurité comprise pour les écrans moins hauts.
 */
export const LEGEND_HEADROOM = 0.18;

/**
 * Élargit une emprise autour de son centre jusqu'à une taille minimale.
 *
 * Un chapitre très petit — le Gate 0 de la Phase 0 tient dans un seul mois — serait cadré au zoom
 * maximal : deux boîtes en plein écran, sans repère autour. Une emprise plancher le garde à l'échelle
 * de ses voisins.
 */
export function atLeast(b: Bounds, width: number, height: number): Bounds {
  const w = Math.max(b.width, width), h = Math.max(b.height, height);
  return { x: b.x - (w - b.width) / 2, y: b.y - (h - b.height) / 2, width: w, height: h };
}

export function chapterBounds(nodes: LNode[], card: PhaseCard, headroom = 0): Bounds | undefined {
  // Les étapes seules, sans l'étiquette de phase : celle-ci est posée tout à gauche de la mise en page,
  // très loin des étapes d'un chapitre étroit, et l'inclure étirait l'emprise sur une large bande vide.
  // Le chapitre est de toute façon nommé deux fois ailleurs — dans le rail et dans la barre de présentation.
  const dedans = new Set<string>(card.steps);
  const pris = nodes.filter(n => dedans.has(n.id));
  if (!pris.length) return undefined;
  const borne = card.clipTo ? nodes.find(n => n.id === card.clipTo) : undefined;
  const x = Math.max(Math.min(...pris.map(n => n.x)), borne ? borne.x : -Infinity);
  const y = Math.min(...pris.map(n => n.y));
  const x2 = Math.min(Math.max(...pris.map(n => n.x + n.w)), borne ? borne.x + borne.w : Infinity);
  const y2 = Math.max(...pris.map(n => n.y + n.h));
  // la réserve s'ajoute vers le haut seulement : le chapitre descend sous la légende, il ne rétrécit pas
  const marge = (y2 - y) * headroom;
  return { x, y: y - marge, width: x2 - x, height: y2 - y + marge };
}
