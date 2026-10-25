/**
 * SENTINEL-DEFENSE — charte écran des présentations du séjour.
 *
 * Fond nuit, texte clair, un seul accent : l'orange des services SENTINEL de la charte des documents,
 * éclairci pour le fond sombre ; le rouge est réservé à l'alerte. Les teintes des capacités reprennent les
 * familles de la charte (cœur de mission, mémoire, gouvernance, apprentissage), transposées à teinte
 * constante. Une idée par diapositive, peu de texte, en grand.
 *
 * `nouveauDeck(etiquette, options)` rend un contexte `d` : la présentation (`d.pres`), le graphe du
 * corpus (`d.G`), la charte (`d.K`) et les outils de dessin, que les briques (briques.js) emploient.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');

const ROOT = path.resolve(__dirname, '../../../..');
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'graph/graph.json'), 'utf8'));
const MEDIAS = path.resolve(__dirname, '../medias');

const K = {
  bg: '0B1220', panel: '131C2C', panel2: '1A2538', line: '2C3A52',
  text: 'F3F5F8', soft: 'C9D1DD', muted: '8E9BB0',
  accent: 'E08A2B', alert: 'D9544A',
  core: '8FA3BA', habil: '6DAF67', gov: 'D0605A', learn: 'D8B04A',
};
const FONT = 'Calibri';

/**
 * Une adresse de l'explorateur citée par une présentation doit mener quelque part : mêmes formes que
 * app/src/route.ts, et les objets désignés doivent exister dans le graphe. Sinon la génération échoue,
 * plutôt qu'un écran d'accueil devant le ministre.
 */
function verifierVue(vue) {
  const a = (id, type) => G.nodes.some(n => n.id === id && n.type === type);
  const p = vue.replace(/^#\//, '').split('/');
  const ok = ['carte', 'registre', 'phase0', 'garanties'].includes(p[0]) && p.length === 1
    || p[0] === 'capacite' && a(p[1], 'Capability') && (p.length === 2 || p.length === 3 && a(p[2], 'SubCapability'))
    || p[0] === 'parcours' && p.length === 2 && a(p[1], 'Capability')
    || p[0] === 'flux' && p.length === 2 && a(`wf:${p[1]}`, 'Workflow');
  if (!vue.startsWith('#/') || !ok) throw new Error(`présentations : adresse de l'explorateur invalide ou absente du graphe : ${vue}`);
  return vue;
}
const W = 13.333, H = 7.5, M = 0.6;

function nouveauDeck(etiquette, { restreint = false, titre = '' } = {}) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = `SENTINEL-DEFENSE : ${titre || etiquette}`;
  pres.author = 'HIDIYA';
  pres.company = 'HIDIYA';
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

  const pied = `SENTINEL-DEFENSE  ·  ${etiquette}${restreint ? '  ·  DIFFUSION RESTREINTE' : ''}`;
  const piedObj = { text: { text: pied, options: { x: M, y: 7.0, w: 7, h: 0.3, fontFace: FONT, fontSize: 10, color: restreint ? K.alert : K.muted, margin: 0 } } };
  const numero = { x: W - M - 0.5, y: 7.0, w: 0.5, h: 0.3, fontFace: FONT, fontSize: 10, color: K.muted, align: 'right' };
  pres.defineSlideMaster({
    title: 'CONTENU', background: { color: K.bg },
    objects: [
      piedObj,
      { placeholder: { options: { name: 'kicker', type: 'body', x: M, y: 0.45, w: W - 2 * M, h: 0.35, fontFace: FONT, fontSize: 12, bold: true, color: K.accent, charSpacing: 3, margin: 0, valign: 'middle' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.85, w: W - 2 * M, h: 1.0, fontFace: FONT, fontSize: 32, bold: true, color: K.text, margin: 0, valign: 'top', align: 'left' }, text: '' } },
    ],
    slideNumber: numero,
  });
  pres.defineSlideMaster({ title: 'SECTION', background: { color: K.bg }, objects: [piedObj], slideNumber: numero });
  pres.defineSlideMaster({ title: 'COUVERTURE', background: { color: K.bg }, objects: [] });

  const T = (s, txt, o) => s.addText(txt, { isTextBox: true, fontFace: FONT, color: K.text, margin: 0, valign: 'top', ...o });
  const box = (s, x, y, w, h, fill = K.panel, o = {}) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill, width: 0 }, ...o });
  const rond = (s, x, y, dia, color) => s.addShape(pres.shapes.OVAL, { x, y, w: dia, h: dia, fill: { color }, line: { color, width: 0 } });
  const trait = (s, x1, y1, x2, y2, color = K.line, width = 1.25, o = {}) =>
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
      flipH: x2 < x1, flipV: y2 < y1, line: { color, width, ...o } });
  /** Ligne brisée fléchée : pts = [[x, y], …] ; la flèche est posée sur le dernier segment. */
  const fleche = (s, pts, color = K.muted, { width = 1.5, dash } = {}) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      trait(s, x1, y1, x2, y2, color, width, { ...(dash ? { dashType: dash } : {}), ...(i === pts.length - 2 ? { endArrowType: 'triangle' } : {}) });
    }
  };
  const chevron = (s, x, y, color = K.muted, size = 0.22) =>
    s.addShape(pres.shapes.CHEVRON, { x, y, w: size, h: size * 1.4, fill: { color }, line: { color, width: 0 } });
  const source = (s, pages) => T(s, /^\d/.test(pages) ? `Dossier de projet, p. ${pages}` : pages, { x: W - M - 4.6, y: 7.0, w: 3.9, h: 0.3, fontSize: 10, color: K.muted, align: 'right' });
  const pastille = (s, x, y, texte, dia = 0.5, couleur = K.accent) => {
    rond(s, x, y, dia, K.panel2);
    T(s, texte, { x, y, w: dia, h: dia, fontSize: dia > 0.45 ? 18 : 13, bold: true, color: couleur, align: 'center', valign: 'middle' });
  };

  // plan de la présentation : titre et pages du dossier citées, diapositive par diapositive (lu par les discours)
  const plan = [];
  /** `vue` : l'adresse de l'explorateur correspondante, vérifiée et gardée dans le plan (discours) ; le premier séjour
   *  se tient sans démonstration : les notes renvoient à la page du dossier. */
  const contenu = (kicker, titre, pages, notes, { taille, vue } = {}) => {
    const s = pres.addSlide({ masterName: 'CONTENU' });
    plan.push({ titre, pages, ...(vue ? { vue: verifierVue(vue) } : {}) });
    s.addText(kicker.toUpperCase(), { placeholder: 'kicker' });
    s.addText(titre, { placeholder: 'title', ...(taille ? { fontSize: taille } : {}) });
    if (pages) source(s, pages);
    const n = [notes, pages && `Si la question vient : renvoyer au dossier de projet, page ${pages}.`].filter(Boolean).join('\n\n');
    if (n) s.addNotes(n);
    return s;
  };
  const section = (kicker, titre, sous, pages, notes) => {
    const s = pres.addSlide({ masterName: 'SECTION' });
    plan.push({ titre, pages });
    T(s, kicker.toUpperCase(), { x: M + 0.2, y: 2.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: K.accent, charSpacing: 3 });
    T(s, titre, { x: M + 0.2, y: 2.8, w: 10.5, h: 1.8, fontSize: 40, bold: true });
    if (sous) T(s, sous, { x: M + 0.2, y: 4.7, w: 10, h: 0.9, fontSize: 20, color: K.soft });
    if (pages) source(s, pages);
    if (notes) s.addNotes(notes);
    return s;
  };

  return { pres, plan, verifierVue, G, K, W, H, M, MEDIAS, restreint, T, box, rond, trait, fleche, chevron, source, pastille, contenu, section };
}

module.exports = { nouveauDeck, verifierVue, K, W, H, M, G, FONT };
