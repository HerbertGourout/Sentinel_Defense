/**
 * Tests de la couche d'affichage (sans navigateur) : `npm test` (tsx).
 * Partage de l'espace (src/split.ts), préférences (src/prefs.ts) et révélation progressive
 * (src/graph/reveal.ts) sont des fonctions pures : elles se vérifient sans DOM ni React.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertGraph, buildIndex } from '../src/graph/index';
import { capabilityMapLayout, focusLayout, issuesLabel, phase0Layout, workflowLayout, type Layout } from '../src/graph/layout';
import { isolatePath, pathLabel, stepNeighbourhood } from '../src/graph/paths';
import { layoutToSvg } from '../src/graph/svg';
import { PALETTES } from '../src/theme';
import { activePhase, atLeast, firstStepOf, gateCards, phaseCards, splitPhaseLabel, chapterBounds, LEGEND_HEADROOM } from '../src/graph/phases';
import { stepsOf } from '../src/graph/queries';
import { orient } from '../src/graph/viewOptions';
import { buildRevealSteps, revealAll, revealedAt } from '../src/graph/reveal';
import {
  DEFAULT_SPLIT, MAX_FRACTION, MIN_PANE_PX, clampRatio, orientationFor, paneSizes, ratioFromPointer, togglePane,
} from '../src/split';
import { DEFAULT_PLAYBACK, SPEED_MAX_MS, SPEED_MIN_MS, mergePrefs, speedLabel } from '../src/prefs';
import {
  HOME, ID_SAFE, applyPatch, fromHash, isDeselection, opensElsewhere, resolveRoute, routeFromHash,
  selectIn, toHash,
} from '../src/route';

const file = fileURLToPath(new URL('../../corpus/graph/graph.json', import.meta.url));
const ix = buildIndex(assertGraph(JSON.parse(readFileSync(file, 'utf8'))));

let failed = 0;
const check = (cond: unknown, msg: string) => { if (!cond) { failed++; console.error('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };

console.log("partage de l'espace");
{
  const r = routeFromHash(ix, '#/comparer/CS01/CS02');
  check(r.state.view === 'compare' && r.state.a === 'CS01' && r.state.b === 'CS02', 'adresse de comparaison lue');
  check(toHash(r) === '#/comparer/CS01/CS02', 'adresse de comparaison : aller-retour');
  check(routeFromHash(ix, '#/comparer/CS01/CS01').state.view === 'home', 'comparer une capacité avec elle-même : accueil');
  check(routeFromHash(ix, '#/comparer/CS01/XX99').state.view === 'home', 'comparaison inconnue : accueil');
}
check(clampRatio(0.5, 1200) === 0.5, 'ratio au milieu conservé');
check(clampRatio(0.99, 1000) === 1 - MIN_PANE_PX / 1000, `panneau de droite jamais sous ${MIN_PANE_PX} px`);
check(clampRatio(0.01, 1000) === MIN_PANE_PX / 1000, `panneau de gauche jamais sous ${MIN_PANE_PX} px`);
check(clampRatio(0.99, 4000) === MAX_FRACTION, 'jamais plus de 80 % sur grand écran');
check(clampRatio(0.01, 4000) === 1 - MAX_FRACTION, 'jamais moins de 20 % sur grand écran');
check(clampRatio(0.9, 300) === 0.5, 'conteneur trop petit pour deux panneaux : retour au milieu');
check(clampRatio(Number.NaN, 1200) === DEFAULT_SPLIT.ratio && clampRatio(0.5, 0) === DEFAULT_SPLIT.ratio,
  'valeurs aberrantes : valeur par défaut');
check(ratioFromPointer(900, 100, 1000) === 0.8, 'glisser : position du curseur → ratio borné');
check(orientationFor(1440) === 'row' && orientationFor(600) === 'column', 'disposition : côte à côte, empilée sur petit écran');

const both = paneSizes({ ratio: 0.6, mode: 'both' }, 1200);
check(Math.round(both.canvas) === 60 && Math.round(both.text) === 40, 'mode partagé : 60 / 40');
check(paneSizes({ ratio: 0.6, mode: 'canvas' }, 1200).text === 0, 'schéma seul : panneau de détail masqué');
check(paneSizes({ ratio: 0.6, mode: 'text' }, 1200).canvas === 0, 'texte seul : schéma masqué');
check(togglePane({ ratio: 0.5, mode: 'both' }, 'canvas').mode === 'canvas'
  && togglePane({ ratio: 0.5, mode: 'canvas' }, 'canvas').mode === 'both', 'bascule plein écran puis retour');
check(togglePane({ ratio: 0.7, mode: 'both' }, 'text').ratio === 0.7, 'le ratio est conservé pendant un plein écran');

console.log('préférences');
check(JSON.stringify(mergePrefs(null)) === JSON.stringify(mergePrefs(undefined)), 'stockage vide : valeurs par défaut');
check(mergePrefs({ split: { ratio: 'oui', mode: 'both' } }).split.ratio === DEFAULT_SPLIT.ratio, 'ratio non numérique rejeté');
check(mergePrefs({ split: { ratio: 0.3, mode: 'canvas' } }).split.mode === 'canvas', 'mode valide conservé');
check(mergePrefs({ split: { ratio: 0.3, mode: 'plein' } }).split.mode === 'both', 'mode inconnu rejeté');
check(mergePrefs({ view: { direction: 'XX', curve: 'step', theme: 'sombre' } }).view.direction === 'TB', 'sens inconnu → TB');
check(mergePrefs({ view: { curve: 'step', theme: 'sombre' } }).view.theme === 'sombre', 'thème valide conservé');
check(mergePrefs({ view: {} }).view.direction === null, 'sens absent = sens naturel de la vue');
check(mergePrefs({ playback: { speedMs: 99999 } }).playback.speedMs === SPEED_MAX_MS
  && mergePrefs({ playback: { speedMs: 1 } }).playback.speedMs === SPEED_MIN_MS, 'vitesse ramenée dans les bornes');
check(mergePrefs({ playback: { autoplay: 'oui' } }).playback.autoplay === DEFAULT_PLAYBACK.autoplay, 'case non booléenne rejetée');
check(mergePrefs('{}').playback.showAll === DEFAULT_PLAYBACK.showAll, 'stockage corrompu : valeurs par défaut');
check(speedLabel(1000) === '1.0x' && speedLabel(200) === '5.0x' && speedLabel(3000) === '0.3x', 'vitesse affichée en multiplicateur');

console.log("adresse (route.ts)");
// Un échantillon qui couvre les six vues, la sous-capacité, les neuf familles d'identifiants du corpus
// et la forme « rien de désigné ». L'aller-retour exact est ce qui rend une adresse collable.
const ADRESSES = [
  '#/', '#/carte', '#/garanties', '#/registre', '#/phase0', '#/phase0?n=ph0:c5', '#/phase0?n=point:13',
  '#/capacite/CS01', '#/capacite/CS06/CS06.2',
  '#/parcours/CS01', '#/parcours/CS09?n=step:incident:1',
  '#/flux/orientation', '#/flux/structuration',
  '#/carte?n=CS04', '#/registre?n=point:22', '#/garanties?n=gar:souverainete',
  '#/flux/structuration?n=step:structuration:11A',
  '#/flux/orientation?n=svc:orientation:C01',
  '#/flux/orientation?n=ind:orientation:1',
  '#/flux/orientation?n=zone:orientation:1',
  '#/capacite/CS01/CS01.3?n=svc:orientation:C01',
  '#/registre?n=fd:1',
  '#/flux/orientation?n=',
];
for (const a of ADRESSES) check(toHash(fromHash(a)) === a, `aller-retour exact : ${a}`);

check(toHash(fromHash('#/capacite/CS01?n=CS01')) === '#/capacite/CS01',
  'une sélection qui redit le sujet de la vue est retirée de l\'adresse');
check(toHash(fromHash('#/flux/orientation?n=wf:orientation')) === '#/flux/orientation', 'idem pour un flux');
for (const a of [...ADRESSES, '', '#', '#/carte/xyz']) {
  const une = toHash(fromHash(a));
  check(toHash(fromHash(une)) === une, `normalisation idempotente : « ${a} » → ${une}`);
}

// Un « où » illisible ne mène nulle part ; un « quoi » illisible est abandonné seul.
for (const a of ['', '#', '#/', '#/inconnu', '#/capacite', '#/flux', '#/carte/xyz', '#/capacite/CS 01', '#/flux/%'])
  check(fromHash(a).state.view === 'home', `adresse invalide « ${a} » : repli sur l'accueil`);
const abime = fromHash('#/carte?n=nœud interdit');
check(abime.state.view === 'map' && abime.sel === '',
  'sélection illisible abandonnée seule : la vue est conservée');

// Replis sémantiques, contre le vrai graphe.
check(resolveRoute(ix, fromHash('#/capacite/CS42')).state.view === 'home',
  'capacité absente du graphe : accueil — focusLayout déréférence le nœud sans contrôle');
check(resolveRoute(ix, fromHash('#/flux/inexistant')).state.view === 'home', 'workflow absent : accueil');
check(resolveRoute(ix, fromHash('#/parcours/CS42')).state.view === 'home', "parcours d'une capacité absente : accueil");
check(resolveRoute(ix, fromHash('#/parcours/CS01.3')).state.view === 'home', "parcours d'une sous-capacité : accueil (le parcours est celui d'une capacité)");
const melange = resolveRoute(ix, fromHash('#/capacite/CS01/CS06.2'));
check(melange.state.view === 'focus' && (melange.state as { sub?: string }).sub === undefined,
  'sous-capacité d\'une autre capacité : abandonnée, on reste sur le focus');
check(resolveRoute(ix, fromHash('#/carte?n=CS99')).sel === '', 'nœud absent : sélection abandonnée');
check(resolveRoute(ix, fromHash('#/capacite/CS01')).sel === 'CS01', 'à l\'arrivée, le sujet de la vue est désigné');

// Le contrôle qui garantit l'absence d'encodage : si le corpus introduit un identifiant accentué ou
// espacé, il échoue en nommant le coupable.
const impurs = ix.graph.nodes.filter(n => !ID_SAFE.test(n.id));
check(impurs.length === 0,
  `les ${ix.graph.nodes.length} identifiants tiennent dans une adresse sans encodage${impurs.length ? ' — ' + impurs.slice(0, 3).map(n => n.id).join(', ') : ''}`);

// Conservation d'identité : l'invariant qui empêche la mise en page d'être recalculée et l'entrée en
// scène de rejouer à chaque clic.
const r0 = resolveRoute(ix, fromHash('#/flux/structuration'));
const r1 = applyPatch(ix, r0, { select: 'step:structuration:8' });
check(r1.state === r0.state,
  'désigner un nœud ne remplace pas l\'objet de vue : la mise en page n\'est pas recalculée');
check(r1 !== r0 && r1.sel === 'step:structuration:8', 'mais la sélection a bien changé');
check(applyPatch(ix, r1, { select: 'step:structuration:8' }) === r1,
  'désigner deux fois le même nœud rend la route inchangée : aucun rendu, aucune écriture d\'adresse');
check(selectIn(ix, r0, '').sel === '' && selectIn(ix, r0, '').state === r0.state,
  'un clic sur le fond de la scène désélectionne sans changer de vue');
check(routeFromHash(ix, '#/flux/structuration', r0) === r0,
  'une adresse qui décrit la route courante rend l\'objet courant : pas de boucle de rendu');

// Sémantique de navigation, désormais testable hors navigateur.
const focus = resolveRoute(ix, fromHash('#/capacite/CS01/CS01.3'));
check((applyPatch(ix, focus, { view: 'focus', cs: 'CS01' }).state as { sub?: string }).sub === undefined,
  'rouvrir le focus d\'une capacité replie la sous-capacité — comportement d\'origine, rendu visible');
check(applyPatch(ix, HOME, { select: 'step:orientation:5' }).state.view === 'workflow',
  'désigner une étape depuis l\'accueil emmène dans son flux');
check(toHash(applyPatch(ix, HOME, { select: 'point:22' })) === '#/registre?n=point:22',
  'un point d\'architecture ouvre le registre');
const parcours = resolveRoute(ix, fromHash('#/parcours/CS01'));
check(parcours.sel === 'CS01' && toHash(parcours) === '#/parcours/CS01', 'parcours : la capacité est le sujet de la vue');
check(applyPatch(ix, parcours, { select: 'step:collecte:12' }).state === parcours.state,
  'dans un parcours, désigner une étape de la capacité ne quitte pas le parcours');
check(applyPatch(ix, parcours, { select: 'step:structuration:1' }).state.view === 'workflow',
  "une étape d'une autre capacité ouvre son flux");
check(toHash(applyPatch(ix, HOME, { view: 'parcours', cs: 'CS06' })) === '#/parcours/CS06', "lien vers le parcours d'une capacité");
const surLaCarte = resolveRoute(ix, fromHash('#/carte'));
check(applyPatch(ix, surLaCarte, { select: 'CS04' }).state.view === 'map',
  'sur la carte, désigner une capacité ne quitte pas la carte');
check((selectIn(ix, focus, 'CS01.5').state as { sub?: string }).sub === 'CS01.5',
  'dans le focus, cliquer une sous-capacité déplie ses services');
check(toHash(applyPatch(ix, HOME, { select: 'ph0:g1' })) === '#/phase0?n=ph0:g1',
  'un jalon de la Phase 0 ouvre le calendrier');
const ph0Route = resolveRoute(ix, fromHash('#/phase0?n=ph0:c5'));
check(applyPatch(ix, ph0Route, { select: 'point:13' }).state === ph0Route.state,
  "depuis la Phase 0, un point d'architecture se lit sur place, à côté de la composante qui l'instruit");
check(applyPatch(ix, HOME, { select: 'gar:souverainete' }).state.view === 'map',
  'une garantie, qui n\'a pas de vue propre, emmène à la carte plutôt que de ne rien faire');

const clic = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
check(!opensElsewhere(clic), 'clic simple : c\'est l\'explorateur qui navigue');
check(opensElsewhere({ ...clic, ctrlKey: true }) && opensElsewhere({ ...clic, metaKey: true })
   && opensElsewhere({ ...clic, button: 1 }), 'clic modifié ou bouton du milieu : le navigateur ouvre ailleurs');
check(isDeselection(r1, selectIn(ix, r1, '')), 'désélection : l\'entrée d\'historique est remplacée');
check(!isDeselection(r1, applyPatch(ix, r1, { view: 'map' })), 'changer de vue empile bien une entrée');

console.log('révélation progressive');
const views: { name: string; layout: Layout }[] = [
  { name: 'carte', layout: capabilityMapLayout(ix) },
  { name: 'focus CS09', layout: focusLayout(ix, 'CS09') },
  { name: 'flux orientation', layout: workflowLayout(ix, 'wf:orientation') },
  { name: 'flux validation', layout: workflowLayout(ix, 'wf:validation') },
  { name: 'flux orientation (LR)', layout: orient(workflowLayout(ix, 'wf:orientation'), 'LR') },
];
for (const v of views) {
  const steps = buildRevealSteps(v.layout);
  const end = revealedAt(steps, steps.length - 1);
  const all = revealAll(v.layout);
  check(steps.length > 1, `${v.name} : ${steps.length} étapes`);
  check(end.nodes.size === all.nodes.size && end.edges.size === all.edges.size,
    `${v.name} : à la dernière étape, tout est visible (${all.nodes.size} nœuds, ${all.edges.size} liens)`);
  const empty = revealedAt(steps, -1);
  check(empty.nodes.size === 0 && empty.edges.size === 0, `${v.name} : avant la première étape, schéma vide`);
  // la progression est monotone : rien ne disparaît d'une étape à l'autre
  let prev = 0, monotone = true, everyStepAdds = true;
  for (let i = 0; i < steps.length; i++) {
    const n = revealedAt(steps, i).nodes.size + revealedAt(steps, i).edges.size;
    if (n < prev) monotone = false;
    if (n === prev) everyStepAdds = false;
    prev = n;
  }
  check(monotone, `${v.name} : progression monotone, rien ne disparaît`);
  check(everyStepAdds, `${v.name} : chaque étape fait apparaître quelque chose`);
  // un lien n'apparaît jamais avant les deux nœuds qu'il relie
  const byId = new Map(v.layout.edges.map(e => [e.id, e]));
  let ordered = true;
  for (let i = 0; i < steps.length; i++) {
    const r = revealedAt(steps, i);
    for (const id of r.edges) {
      const e = byId.get(id)!;
      if (!r.nodes.has(e.from) || !r.nodes.has(e.to)) ordered = false;
    }
  }
  check(ordered, `${v.name} : aucun lien avant ses deux extrémités`);
}

// l'ordre suit le flux du corpus : l'étape 1 du workflow apparaît avant l'étape 2
const flux = workflowLayout(ix, 'wf:orientation');
const fluxSteps = buildRevealSteps(flux);
const firstAt = (id: string) => fluxSteps.findIndex(s => s.nodes.includes(id));
check(firstAt('step:orientation:1') < firstAt('step:orientation:2')
  && firstAt('step:orientation:2') < firstAt('step:orientation:19'),
  "flux orientation : l'ordre de révélation est celui des étapes du corpus");
const carte = capabilityMapLayout(ix);
const carteSteps = buildRevealSteps(carte);
const csAt = (id: string) => carteSteps.findIndex(s => s.nodes.includes(id));
check(csAt('CS01') < csAt('CS02') && csAt('CS02') < csAt('CS03'),
  'carte : la chaîne se déroule CS01, CS02… puis les bandes transverses en dernier');
check(carteSteps[carteSteps.length - 1].kind === 'bands', 'carte : les capacités transverses ferment le déroulé');

console.log('rail narratif (phases)');
const lab = splitPhaseLabel('Zone 4 · Contrôle et confiance : étapes 8 à 11');
check(lab.rank === 'Zone 4' && lab.title === 'Contrôle et confiance' && lab.detail === 'étapes 8 à 11',
  'libellé découpé en rang, titre et complément');
const lab2 = splitPhaseLabel('Phase 1 · Orienter : du besoin exprimé aux ordres de recherche');
check(lab2.rank === 'Phase 1' && lab2.title === 'Orienter', 'découpe valable aussi pour les flux de capacité');
const lab3 = splitPhaseLabel('Un libellé sans séparateur');
check(lab3.rank === '' && lab3.title === 'Un libellé sans séparateur' && lab3.detail === '',
  'libellé hors format conservé entier — aucune découpe inventée');

const cards = phaseCards(ix, 'wf:structuration');
check(cards.length === 5, `structuration : ${cards.length} chapitres`);
check(cards.every((c, i) => c.order === i + 1), 'chapitres dans l\'ordre du corpus');
check(cards[3].rank === 'Zone 4' && cards[3].title === 'Contrôle et confiance', 'zone 4 : « Contrôle et confiance »');

// les chapitres couvrent toutes les étapes du workflow, sans recouvrement
const stepIds = stepsOf(ix, 'wf:structuration').map(s => s.id);
const covered = cards.flatMap(c => c.steps);
check(covered.length === stepIds.length && new Set(covered).size === covered.length,
  `les ${cards.length} chapitres couvrent les ${stepIds.length} étapes, sans recouvrement`);
check(covered.every(id => stepIds.includes(id)), 'aucune étape étrangère au workflow');
check(firstStepOf(cards[0]) === stepIds[0], 'premier chapitre : première étape du workflow');

check(activePhase(cards, 'step:structuration:8') === cards[3].id, 'étape 8 sélectionnée → chapitre « Contrôle et confiance »');
check(activePhase(cards, cards[1].id) === cards[1].id, 'chapitre sélectionné directement');
check(activePhase(cards, '') === '', 'rien de sélectionné : aucun chapitre mis en avant');
check(activePhase(cards, '', new Set(cards[0].steps)) === cards[0].id, 'à défaut, le chapitre de la dernière étape révélée');
check(activePhase(cards, '', new Set([...cards[0].steps, ...cards[2].steps])) === cards[2].id,
  'le chapitre retenu est le plus avancé des chapitres révélés');
check(phaseCards(ix, 'wf:acces').length > 0 && phaseCards(ix, 'CS01').length === 0,
  'un nœud sans phase ne produit aucun chapitre');

console.log('issues de décision');
const struct = workflowLayout(ix, 'wf:structuration');
const dec10 = struct.nodes.find(n => (n.data as Record<string, unknown>).num === '10')!;
const dec3 = struct.nodes.find(n => (n.data as Record<string, unknown>).num === '3')!;
const iss10 = (dec10.data as { issues: { label: string; to: string }[] }).issues;
const iss3 = (dec3.data as { issues: { label: string; to: string }[] }).issues;
check(issuesLabel(iss10) === 'Non → 11B · Oui → 11A' || issuesLabel(iss10) === 'Oui → 11A · Non → 11B',
  `décision 10 : issues portées par la mise en page (« ${issuesLabel(iss10)} »)`);
check(iss3.length === 6 && issuesLabel(iss3) === '6 parcours possibles',
  'décision 3 : au-delà de quatre sorties, le nombre de parcours — même règle que les documents Word');
const plain = struct.nodes.find(n => (n.data as Record<string, unknown>).num === '8')!;
check(((plain.data as { issues: unknown[] }).issues).length === 0, 'une étape qui n\'est pas une décision n\'a aucune issue');
check(issuesLabel([]) === '' && issuesLabel([{ label: '', to: '4' }]) === '→ 4', 'issue sans libellé : la cible seule');
const svgStruct = layoutToSvg(struct, { title: 'Structuration', colors: PALETTES.charte });
check(svgStruct.includes('◆ Décision 10') && svgStruct.includes('6 parcours possibles'),
  'export SVG : glyphe ◆ et issues, comme la cellule de décision du document');

console.log('cadrage par chapitre');
// Ce qui justifie ce cadrage : un flux entier ajusté à un écran de salle est illisible. Le contrôle
// compare l'emprise d'un chapitre à celle du flux entier — c'est le rapport qui fait la lisibilité.
const cartes = phaseCards(ix, 'wf:structuration');
const fluxStruct = workflowLayout(ix, 'wf:structuration');
const tout = { h: Math.max(...fluxStruct.nodes.map(n => n.y + n.h)) - Math.min(...fluxStruct.nodes.map(n => n.y)) };
check(cartes.length >= 3, `structuration : ${cartes.length} chapitres`);
for (const c of cartes) {
  const b = chapterBounds(fluxStruct.nodes, c)!;
  check(!!b && b.height > 0 && b.height < tout.h,
    `chapitre « ${c.title} » : ${Math.round(b.height)} px de haut contre ${Math.round(tout.h)} pour le flux entier`);
  // l'emprise contient toutes les étapes du chapitre — et pas l'étiquette de phase, volontairement
  const dedans = fluxStruct.nodes.filter(n => c.steps.includes(n.id));
  check(dedans.every(n => n.x >= b.x && n.y >= b.y && n.x + n.w <= b.x + b.width && n.y + n.h <= b.y + b.height),
    `chapitre « ${c.title} » : ses ${dedans.length} étapes tiennent dans l'emprise`);
  const etiquette = fluxStruct.nodes.find(n => n.id === c.id);
  check(!etiquette || etiquette.x < b.x, `chapitre « ${c.title} » : l'étiquette de zone reste hors de l'emprise`);
}
// les chapitres se suivent sans se chevaucher dans le sens de lecture
const boites = cartes.map(c => chapterBounds(fluxStruct.nodes, c)!).sort((a, b) => a.y - b.y);
check(boites.every((b, i) => i === 0 || b.y >= boites[i - 1].y),
  'les chapitres se succèdent dans le sens de lecture du flux');
check(chapterBounds([], cartes[0]) === undefined, 'aucune emprise sur une mise en page qui ne porte pas le chapitre');

// Réserve de la légende de présentation. Mesuré à l'écran : sans elle, la première étape du chapitre
// et son bandeau de zone passaient sous la légende 38 fois sur 39 étapes du flux `orientation`.
check(LEGEND_HEADROOM > 0 && LEGEND_HEADROOM < 0.5, `réserve de légende : ${LEGEND_HEADROOM}`);
for (const c of cartes) {
  const nu = chapterBounds(fluxStruct.nodes, c)!;
  const avec = chapterBounds(fluxStruct.nodes, c, LEGEND_HEADROOM)!;
  check(avec.y < nu.y, `chapitre « ${c.title} » : la réserve s'ajoute au-dessus`);
  check(Math.abs(avec.y + avec.height - (nu.y + nu.height)) < 1e-6,
    `chapitre « ${c.title} » : le bas de l'emprise ne bouge pas`);
  check(avec.x === nu.x && avec.width === nu.width,
    `chapitre « ${c.title} » : la réserve ne touche pas à la largeur`);
  check(Math.abs(avec.height - nu.height * (1 + LEGEND_HEADROOM)) < 1e-6,
    `chapitre « ${c.title} » : la réserve vaut ${Math.round(LEGEND_HEADROOM * 100)} % de la hauteur`);
  // les étapes restent dedans : on n'a rien rogné
  const dedans = fluxStruct.nodes.filter(n => c.steps.includes(n.id));
  check(dedans.every(n => n.y >= avec.y && n.y + n.h <= avec.y + avec.height),
    `chapitre « ${c.title} » : ses ${dedans.length} étapes tiennent toujours dans l'emprise réservée`);
}
check(chapterBounds(fluxStruct.nodes, cartes[0], 0)!.y === chapterBounds(fluxStruct.nodes, cartes[0])!.y,
  'sans réserve, l\'emprise est inchangée — le défaut ne change rien pour les autres appelants');

// Phase 0 : un chapitre par jalon ; la révélation suit le calendrier, le chapitre courant suit la révélation
const jalons = gateCards(ix);
const cal = phase0Layout(ix);
check(jalons.length === 5 && jalons.every(c => c.steps[0] === c.id), `${jalons.length} chapitres, chacun ouvert par son jalon`);
check(splitPhaseLabel('x').title === 'x' && jalons[1].rank === 'Gate 1' && jalons[1].detail === 'M2–M5',
  `chapitre « ${jalons[1].rank} · ${jalons[1].title} » couvre ${jalons[1].detail}`);
const toutes = jalons.flatMap(c => c.steps.filter(s => s.startsWith('ph0:c')));
check(toutes.length === new Set(toutes).size && toutes.length === cal.nodes.filter(n => n.kind === 'workstream').length,
  "chaque composante appartient à un seul chapitre : celui de la fenêtre où elle s'engage");
const pas = buildRevealSteps(cal);
let suit = true, prec = -1;
for (let i = 0; i < pas.length; i++) {
  const actif = activePhase(jalons, '', revealedAt(pas, i).nodes);
  const rang = jalons.findIndex(c => c.id === actif);
  if (rang < prec) suit = false;
  prec = rang;
}
check(suit && prec === jalons.length - 1, "en déroulant le calendrier, les chapitres avancent sans jamais reculer, jusqu'au dernier jalon");
check(jalons.every(c => !!chapterBounds(cal.nodes, c, LEGEND_HEADROOM)), 'chaque chapitre a une emprise : la présentation le cadre');
// Cadrer un jalon doit rester lisible : une composante longue (Prototypes, M5–M9, engagée dans la
// fenêtre du Gate 1) ne doit pas élargir le cadre au-delà de la fenêtre du jalon.
check(jalons.every(c => {
  const b = chapterBounds(cal.nodes, c)!, g = cal.nodes.find(n => n.id === c.id)!;
  return b.x === g.x && b.width === g.w;
}), "le cadrage de chaque jalon s'en tient à la largeur de sa fenêtre");
const g0 = atLeast(chapterBounds(cal.nodes, jalons[0])!, 760, 520);
const g0nu = chapterBounds(cal.nodes, jalons[0])!;
check(g0.width === 760 && Math.abs((g0.x + g0.width / 2) - (g0nu.x + g0nu.width / 2)) < 1e-6,
  "Gate 0, d'un seul mois : emprise élargie autour de son centre, pas de zoom excessif");
check(atLeast(g0nu, 1, 1).width === g0nu.width, "une emprise déjà assez grande n'est pas modifiée");
const g1 = chapterBounds(cal.nodes, jalons[1])!;
check(g1.width < 1000 && g1.height < 1000, `Gate 1 cadré sur ${Math.round(g1.width)} × ${Math.round(g1.height)} : il tient à l'écran sans être réduit`);

console.log('chemin isolé');
const p8 = isolatePath(ix, 'step:structuration:8');
check(p8.nodes.has('step:structuration:8'), "le chemin contient l'étape d'origine");
check(p8.upstream > 0 && p8.downstream > 0, `étape 8 : ${p8.upstream} en amont, ${p8.downstream} en aval`);
check(p8.nodes.has('step:structuration:1') && p8.nodes.has('step:structuration:14'),
  "le chemin remonte à l'entrée du flux et descend jusqu'à la sortie");
const edgesOk = [...p8.edges].every(id => {
  const [from, to] = id.replace(/^loop:/, '').split('>');
  return p8.nodes.has(from) && p8.nodes.has(to);
});
check(edgesOk, 'aucun lien du chemin ne sort du chemin');
check([...p8.nodes].some(id => id.startsWith('zone:')), 'les phases traversées restent dans le chemin');

// une branche exclut ses sœurs : c'est tout l'intérêt de l'isolement
const p11A = isolatePath(ix, 'step:structuration:11A');
check(p11A.nodes.has('step:structuration:11A') && !p11A.nodes.has('step:structuration:11B'),
  'brancher sur 11A exclut la branche sœur 11B');
const p3A = isolatePath(ix, 'step:structuration:3A');
check(!p3A.nodes.has('step:structuration:3B') && !p3A.nodes.has('step:structuration:3F'),
  'branche 3A : les cinq autres branches de la décision 3 sont hors chemin');
check(p3A.nodes.size < struct.nodes.length, `le chemin isolé (${p3A.nodes.size}) est plus court que le flux entier (${struct.nodes.length})`);

// une boucle de retour est reprise quand ses deux extrémités sont dans le chemin
const vali = isolatePath(ix, 'step:validation:14B');
check([...vali.edges].some(id => id.startsWith('loop:')), 'validation 14B : la boucle de retour fait partie du chemin');
check(isolatePath(ix, 'CS01').nodes.size === 0, "isoler un nœud qui n'est pas une étape ne donne aucun chemin");
check(pathLabel(ix, p8).startsWith('étape 8 :'), 'intitulé lisible du chemin');

console.log('voisinage au survol');
// la règle qui justifie ce second calcul : sur un flux linéaire, le chemin isolé est le flux entier,
// donc il n'atténue rien. Le voisinage, lui, distingue toujours.
const v8 = stepNeighbourhood(ix, 'step:structuration:8');
check(p8.nodes.size >= struct.nodes.filter(n => n.kind === 'step').length,
  `étape 8 : le chemin isolé couvre tout le flux (${p8.nodes.size} nœuds) — il ne distingue rien`);
check(v8.nodes.size < p8.nodes.size, `le voisinage (${v8.nodes.size} nœuds) est strictement plus petit que le chemin (${p8.nodes.size})`);
check(v8.nodes.has('step:structuration:7') && v8.nodes.has('step:structuration:9'),
  'le voisinage contient le prédécesseur et le successeur directs');
check(!v8.nodes.has('step:structuration:1') && !v8.nodes.has('step:structuration:14'),
  "le voisinage s'arrête à un pas : ni l'entrée ni la sortie du flux");
check(v8.upstream === 1 && v8.downstream === 1, `étape 8 : ${v8.upstream} entrant, ${v8.downstream} sortant`);
check([...v8.edges].every(id => {
  const [from, to] = id.replace(/^loop:/, '').split('>');
  return v8.nodes.has(from) && v8.nodes.has(to);
}), 'aucun lien du voisinage ne sort du voisinage');

const v3 = stepNeighbourhood(ix, 'step:structuration:3');
check(v3.downstream === 6, `la décision 3 ouvre ${v3.downstream} branches, toutes dans son voisinage`);
const v1 = stepNeighbourhood(ix, 'step:structuration:1');
check(v1.upstream === 0 && v1.downstream > 0, "la première étape n'a pas d'amont : le survol n'atténuera rien");
check(stepNeighbourhood(ix, 'CS01').nodes.size === 0, "un nœud qui n'est pas une étape n'a pas de voisinage de flux");

console.log(failed ? `\n${failed} contrôle(s) en échec` : '\nTous les contrôles passent');
process.exit(failed ? 1 : 0);
