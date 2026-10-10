/**
 * Rendu SVG d'une mise en page — pur, sans React ni DOM.
 *
 * Même fonction pour deux usages : l'export SVG / PNG de la barre d'outils (dans le navigateur) et les
 * aperçus hors navigateur de test/preview.ts. Le SVG produit est autonome : il ne dépend d'aucune
 * variable CSS, les couleurs y sont écrites en clair, ce qui le rend lisible dans n'importe quel outil.
 */
import { concernLabel, etapeLabel, issueLabel, issuesLabel, reachLabel, type LNode, type Layout, type ServiceCard } from './layout';
import { wrap } from './texte';
import type { Colors, Palette } from '../theme';
import { csPalette, paletteByName } from '../theme';

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export { wrap } from './texte';

const palOf = (n: LNode, c: Colors): Palette => {
  const d = n.data as Record<string, unknown>;
  if (n.kind === 'capability' || n.kind === 'band') return csPalette(n.id, c);
  if (n.kind === 'sub') return csPalette(String(d.sub), c);
  if (n.kind === 'service') return c.sentinel;
  if (n.kind === 'workflow') return d.external ? c.link : c.core;
  if (n.kind === 'step' || n.kind === 'station') return d.decision ? c.decision : d.governance ? c.gov : d.human ? c.human : c.core;
  if (n.kind === 'portal') return d.hors ? c.gov : d.vide ? { ...c.core, stroke: c.muted2 } : csPalette(String(d.cs), c);
  // phases d'un flux et natures du registre : la palette voyage par son nom dans les données du nœud
  if (n.kind === 'phase' || n.kind === 'point' || n.kind === 'cell' || n.kind === 'workstream' || n.kind === 'gate' || n.kind === 'deliverable') {
    return paletteByName(String(d.palette ?? ''), c);
  }
  return c.core;
};
const strokeOf = (style: string, c: Colors): string => ({
  produit: c.core.stroke, socle: c.habil.stroke, retour: c.learn.stroke, orientation: c.link.stroke,
  transverse: c.gov.stroke, flow: c.ink2, branch: c.decision.stroke, loop: c.link.stroke, link: c.muted2,
  passage: c.sentinel.stroke, appui: c.sentinel.stroke, ecart: c.gov.stroke, poursuite: c.muted,
} as Record<string, string>)[style] ?? c.muted2;
const dashOf = (style: string): string => ({
  socle: '6 4', retour: '2 4', orientation: '2 4', transverse: '1 4', loop: '5 4', appui: '6 3', ecart: '3 3', poursuite: '1 3',
} as Record<string, string>)[style] ?? '';

export interface SvgOptions { title: string; colors: Colors }

const PAD = 30, TITLE_H = 30;

/** Encombrement du document SVG produit par `layoutToSvg` (utile pour dimensionner l'export PNG). */
export function svgSize(l: Layout): { width: number; height: number; minX: number; minY: number } {
  const minX = Math.min(0, ...l.nodes.map(n => n.x)), minY = Math.min(0, ...l.nodes.map(n => n.y));
  const maxX = Math.max(...l.nodes.map(n => n.x + n.w)), maxY = Math.max(...l.nodes.map(n => n.y + n.h));
  return { width: maxX - minX + 2 * PAD, height: maxY - minY + 2 * PAD + TITLE_H, minX, minY };
}

/** Rend une mise en page en un document SVG complet (chaîne autonome, prête à être écrite ou téléchargée). */
export function layoutToSvg(l: Layout, { title, colors: c }: SvgOptions): string {
  const pad = PAD;
  const { width, height, minX, minY } = svgSize(l);
  const byId = new Map(l.nodes.map(n => [n.id, n]));
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Carlito, Calibri, Arial, sans-serif" font-size="11">`);
  parts.push(`<rect width="100%" height="100%" fill="${c.bg}"/><text x="${pad}" y="22" font-size="14" font-weight="700" fill="${c.ink}">${esc(title)}</text>`);
  parts.push(`<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c.ink2}"/></marker></defs>`);
  parts.push(`<g transform="translate(${pad - minX},${pad + TITLE_H - minY})">`);
  for (const e of l.edges) {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) continue;
    const h = e.orientation === 'h';
    const x1 = h ? a.x + a.w : a.x + a.w / 2, y1 = h ? a.y + a.h / 2 : a.y + a.h;
    const x2 = h ? b.x : b.x + b.w / 2, y2 = h ? b.y + b.h / 2 : b.y;
    const d = h ? `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`
      : `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`;
    parts.push(`<path d="${d}" fill="none" stroke="${strokeOf(e.style, c)}" stroke-width="1.6" ${dashOf(e.style) ? `stroke-dasharray="${dashOf(e.style)}"` : ''} marker-end="url(#arr)"/>`);
    if (e.label) parts.push(`<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 4}" font-size="9.5" fill="${c.ink2}" text-anchor="middle" style="paint-order:stroke" stroke="${c.surface}" stroke-width="3">${esc(e.label)}</text>`);
  }
  for (const n of l.nodes) {
    const p = palOf(n, c), d = n.data as Record<string, unknown>;
    const badge = n.kind === 'capability' || n.kind === 'band' ? n.id
      : n.kind === 'sub' ? String(d.sub)
      : n.kind === 'service' ? `${d.workflow} ${d.ref}`
      : n.kind === 'step' || n.kind === 'station' ? (d.decision ? `◆ Décision ${d.num}` : `Étape ${d.num}`)
      : n.kind === 'point' ? `Point ${d.num}`
      : n.kind === 'cell' ? String(d.mot ?? '')
      : n.kind === 'workstream' ? `${d.num} · ${d.debut === d.fin ? `M${d.debut}` : `M${d.debut}–M${d.fin}`}`
      : n.kind === 'gate' ? `◆ M${d.mois}`
      : n.kind === 'deliverable' ? `Livrable ${d.num}`
      : n.kind === 'workflow' ? 'Logigramme' : '';
    const fill = n.kind === 'band' || n.kind === 'phase' ? p.band
      : n.kind === 'workflow' || (n.kind === 'step' && !d.decision) ? c.surface : p.fill;
    const tirets = ((n.kind === 'step' || n.kind === 'station') && d.decision) || n.kind === 'gate' || (n.kind === 'portal' && (d.vide || d.hors));
    parts.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6" fill="${fill}" stroke="${p.stroke}" stroke-width="${d.selected ? 2.5 : 1.5}" ${tirets ? 'stroke-dasharray="5 3"' : ''}/>`);
    let y = n.y + 16;
    if (badge) {
      parts.push(`<rect x="${n.x + 8}" y="${n.y + 7}" width="${badge.length * 6.4 + 10}" height="14" rx="3" fill="${p.badge}"/><text x="${n.x + 13}" y="${n.y + 17.5}" font-size="10" font-weight="700" fill="${c.white}">${esc(badge)}</text>`);
      y += 14;
    }
    // lignes de texte coupées à la largeur du nœud ; la hauteur du nœud a été calculée pour les contenir
    const ecrire = (texte: string, taille: number, attrs: string, retrait = 0) => {
      for (const line of wrap(texte, Math.floor((n.w - 20 - retrait) / (taille * 0.5)))) {
        parts.push(`<text x="${n.x + 10 + retrait}" y="${y + 2}" font-size="${taille}" ${attrs}>${esc(line)}</text>`);
        y += taille + 3;
      }
    };
    const service = (s: ServiceCard, avecRef: boolean) => {
      ecrire(avecRef ? `${s.ref} ${s.label}` : s.label, 10.5, `font-weight="700" fill="${c.ink}"`);
      for (const b of s.bullets) {
        parts.push(`<text x="${n.x + 10}" y="${y + 2}" font-size="10" font-weight="700" fill="${c.sentinel.stroke}">•</text>`);
        ecrire(b, 9.5, `fill="${c.ink2}"`, 10);
      }
      if (s.valeur) ecrire(s.valeur, 9.5, `font-style="italic" fill="${c.ink2}"`);
      y += 4;
    };
    if (n.kind === 'service') {
      const s = d as unknown as ServiceCard;
      if (s.issue) ecrire(issueLabel(s.issue), 9.5, `font-weight="700" fill="${c.decision.stroke}"`);
      for (const e of s.etapes) ecrire(etapeLabel(e), 9.5, `fill="${c.muted}"`);
      service(s, false);
    } else if (n.kind === 'effect') {
      // entrée et effet souverain : ils n'ont pas d'intitulé, mais un titre, une description et des apports
      ecrire(String(d.titre ?? ''), 11, `font-weight="700" fill="${c.ink}"`);
      if (d.desc) ecrire(String(d.desc), 9.5, `fill="${c.ink2}"`);
      for (const a of (d.apports ?? []) as string[]) ecrire(a, 9.5, `font-weight="700" fill="${p.stroke}"`);
    } else if (n.kind === 'portal') {
      // bord du parcours : la capacité d'en face, l'étape et ses citations — mêmes lignes qu'à l'écran
      ecrire(String(d.kicker ?? ''), 9, `font-weight="700" fill="${p.stroke}"`);
      ecrire(String(d.titre ?? ''), 11, `font-weight="700" fill="${c.ink}"`);
      for (const l of (d.lignes ?? []) as string[]) ecrire(l, 9.5, `fill="${d.hors ? c.gov.stroke : c.muted}"`);
    } else {
      if (n.kind === 'station' && d.ouvre) ecrire(String(d.ouvre), 9.5, `font-weight="700" fill="${csPalette(String(d.sub), c).stroke}"`);
      ecrire(String(d.label), 11.5, `font-weight="700" fill="${c.ink}"`);
    }
    if (n.kind === 'sub' && d.desc) ecrire(String(d.desc), 9.5, `fill="${c.muted}"`);
    const issues = (d.issues ?? []) as { label: string; to: string }[];
    if (n.kind === 'step' && d.decision && issues.length) {
      // mêmes issues que la cellule de décision des documents Word
      ecrire(issuesLabel(issues), 10, `font-weight="700" fill="${p.stroke}"`);
    } else if (n.kind === 'step' && d.desc) ecrire(String(d.desc), 10, `fill="${c.muted}"`);
    if (n.kind === 'step') for (const s of (d.services ?? []) as ServiceCard[]) { y += 4; service(s, true); }
    if (n.kind === 'workflow') {
      if (d.spec) ecrire(String(d.spec), 9.5, `fill="${c.ink2}"`);
      for (const t of (d.controles ?? []) as string[]) ecrire(t, 9.5, `fill="${c.muted}"`);
    }
    // registre : l'étendue du point, dénombrée depuis le graphe — même texte qu'à l'écran
    if (n.kind === 'point') {
      const txt = concernLabel((d.concerne ?? []) as { type: string; n: number }[]);
      parts.push(`<text x="${n.x + 10}" y="${n.y + n.h - 10}" font-size="9.5" fill="${c.muted}">concerne ${esc(txt)}</text>`);
    }
    // Phase 0 : la portée de la composante sur le cadre d'architecture — même texte qu'à l'écran
    if (n.kind === 'workstream') {
      const txt = reachLabel((d.portee ?? []) as { type: string; n: number }[]);
      if (txt) parts.push(`<text x="${n.x + 10}" y="${n.y + n.h - 10}" font-size="9.5" fill="${c.muted}">${esc(txt)}</text>`);
    }
  }
  parts.push('</g></svg>');
  return parts.join('\n');
}
