/**
 * Tests de la couche de données (sans navigateur) : `npm test` (tsx).
 * Ils lisent corpus/graph/graph.json et vérifient les requêtes et les mises en page.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertGraph, buildIndex } from '../src/graph/index';
import { parcoursOf } from '../src/graph/queries';
import type { Step } from '../src/graph/types';
import { architecturePoints, capabilities, capabilityCounts, capabilityFraming, concernCounts, concernedBy, flowsOf, guaranteeStatus, guaranteesOf, indicatorsOf, pointsConcerning, search, servicesOfStep, servicesOfSub, sheetOf, sheetsConcerning, searchFacets, compareCapabilities, stepsOf, subCapabilities, workflowCounts, workflowsOf, workflowsOfSub } from '../src/graph/queries';
import { capabilityMapLayout, focusLayout, guaranteesLayout, overlaps, parcoursLayout, phase0Layout, reachLabel, registryLayout, workflowLayout, type Layout } from '../src/graph/layout';
import { feedersOf, gates, programme, reachCounts, requiredBy, workstreams } from '../src/graph/queries';
import { buildRevealSteps } from '../src/graph/reveal';
import { ficheOf, indicatorsAtStep, summaryOf } from '../src/graph/fiche';
import { DEFAULT_OPTIONS, orient, type Direction } from '../src/graph/viewOptions';
import { layoutToSvg, svgSize } from '../src/graph/svg';
import { PALETTES, cssVariables } from '../src/theme';

const file = fileURLToPath(new URL('../../corpus/graph/graph.json', import.meta.url));
const ix = buildIndex(assertGraph(JSON.parse(readFileSync(file, 'utf8'))));

let failed = 0;
const check = (cond: unknown, msg: string) => { if (!cond) { failed++; console.error('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };

console.log('index');
check(ix.byId.size === ix.graph.meta.nodes, `${ix.byId.size} nœuds indexés = meta.nodes`);
check(capabilities(ix).length === 10, '10 capacités CS01–CS10');
check(capabilities(ix).map(c => c.id).join() === 'CS01,CS02,CS03,CS04,CS05,CS06,CS07,CS08,CS09,CS10', 'ordre CS01…CS10');
check(ix.byType.get('Workflow')?.length === 25, '25 workflows');
// voie réflexe de l'incident terrain : alertes 2, 3A, 3B et service C22 ; orientation 8D et service C23
check(ix.byType.get('Service')?.length === 390, '390 services habilitants');
check(ix.byType.get('Step')?.length === 416, '416 étapes');

console.log('requêtes');
const subs01 = subCapabilities(ix, 'CS01');
check(subs01.length === 7, 'CS01 : 7 sous-capacités');
check(subs01[0].id === 'CS01.1' && subs01[1].id === 'CS01.7', 'CS01 : ordre de lecture des flux (CS01.1 puis CS01.7)');
check(workflowsOf(ix, 'CS01').map(w => w.key).join() === 'orientation,collecte,qualification,offline', 'CS01 : 4 workflows principaux');
const w011 = workflowsOfSub(ix, 'CS01.1');
check(w011.length === 1 && w011[0].wf.key === 'orientation' && w011[0].steps.includes('8C'), 'CS01.1 réalisée par orientation, étapes 1 à 8C');
check(servicesOfSub(ix, 'CS01.1').length > 0, 'CS01.1 : services rattachés');
// CS09.6 était la seule sous-capacité sans workflow ; le workflow continuite l'a fermée (point 6)
check(servicesOfSub(ix, 'CS09.6').length === 23, 'CS09.6 : 23 services habilitants (manque fermé par le workflow continuite)');
check(workflowsOfSub(ix, 'CS09.6')[0]?.wf.key === 'continuite', 'CS09.6 réalisée par continuite');
check(subCapabilities(ix, 'CS09').every(s => workflowsOfSub(ix, s.id).length > 0), 'CS09 : plus aucune sous-capacité sans workflow');
// le cycle de vie des agents (point 16) est porté par homologation, à cheval sur CS09.5 et CS10.4
check(workflowsOfSub(ix, 'CS09.5').some(w => w.wf.key === 'homologation')
  && workflowsOfSub(ix, 'CS10.4').some(w => w.wf.key === 'homologation'),
  'homologation réalise CS09.5 (contrôle) et CS10.4 (réévaluation, sortie de service)');
check(ix.byType.get('ArchitecturePoint')?.filter(p => (p as { kind: string }).kind === 'Manque').length === 5,
  '5 manques au registre (7 au départ, points 6, 7 et 16 fermés ; point 24, alerte réflexe, ouvert)');
// les cinq manques restants relèvent de la doctrine : ils sont instruits, pas tranchés
const sheets = ix.byType.get('DecisionSheet') ?? [];
check(sheets.length === 5, '5 fiches de décision');
const instruits = ix.graph.edges.filter(e => e.type === 'INSTRUCTS');
check(instruits.length === 5, 'chaque fiche instruit un point');
check(instruits.some(e => e.to === 'point:24'), "l'alerte réflexe (point 24) est instruite par une fiche, pas tranchée par le corpus");
check(instruits.every(e => {
  const pt = ix.byId.get(e.to);
  return pt?.type === 'ArchitecturePoint' && (pt as { kind: string }).kind !== 'Décision prise';
}), "aucune fiche n'instruit un point déjà tranché");
check(sheets.every(s => (s as { options: unknown[] }).options.length >= 2),
  'chaque fiche ouvre au moins deux options');
check(sheets.every(s => (ix.out.get(s.id) ?? []).some(e => e.type === 'CONCERNS')),
  'chaque fiche est rattachée à ce qu\'elle concerne');
const steps = stepsOf(ix, 'wf:orientation');
check(steps.length === 23 && steps[0].num === '1' && steps[7].num === '8A' && steps[10].num === '8D',
  "orientation : 23 étapes dans l'ordre du source, dont le plan de recherche d'urgence 8D");
const { flow, loops } = flowsOf(ix, 'wf:orientation');
check(flow.length === 24 && loops.length === 2, 'orientation : 24 arêtes de flux (la réponse immédiate rejoint la constitution de la réponse), 2 boucles');
check(flow.filter(e => e.decision).length === 6, 'orientation : 6 branches de décision (la décision 7 en a quatre)');
const al = stepsOf(ix, 'wf:alertes');
check(al.map(x => x.num).slice(0, 5).join() === '1,2,3A,3B,4' && (ix.byId.get('step:alertes:2') as Step).decision,
  'alertes : la décision de danger immédiat précède la constitution du dossier');
check(servicesOfStep(ix, 'step:alertes:3A').some(x => x.ref === 'C22') && servicesOfStep(ix, 'step:alertes:4').some(x => x.ref === 'C02'),
  'alertes : le service ajouté prend C22, les services existants gardent leur numéro');
check(servicesOfStep(ix, 'step:orientation:1').some(s => s.ref === 'C01'), 'orientation étape 1 enrichie par C01');
check(indicatorsOf(ix, 'wf:orientation').length === 6, 'orientation : 6 indicateurs');
check(pointsConcerning(ix, 'CS06').length >= 1, 'CS06 : au moins un point d\'architecture');
check(search(ix, 'BRQ').length > 0, 'recherche « BRQ »');
check(search(ix, 'detection').some(h => /détection/i.test(h.label)), 'recherche sans accent : « detection » trouve « Détection »');
check(search(ix, 'DÉTECTION').length === search(ix, 'detection').length, 'recherche insensible à la casse et aux accents');
{
  const facettes = searchFacets(ix, 'detection');
  check(facettes.length > 0, 'facettes par type renvoyées');
  const t = facettes[0].type;
  check(search(ix, 'detection', 500, [t]).every(h => h.type === t), 'filtre par type respecté');
  check(search(ix, 'detection', 500, [t]).length === facettes[0].n, 'la facette compte exactement les résultats filtrés');
}
{
  const [a, b] = capabilities(ix);
  const cmp = compareCapabilities(ix, a.id, b.id);
  check(cmp.countsA.services === capabilityCounts(ix, a.id).services, 'comparaison : empreinte de A identique à capabilityCounts');
  check(cmp.guarantees.length === 7, 'comparaison : sept garanties alignées');
  check(compareCapabilities(ix, a.id, a.id).sharedWorkflows.length >= 0, 'comparaison : une capacité avec elle-même ne plante pas');
}

console.log('mises en page');
const map = capabilityMapLayout(ix);
check(map.nodes.length === 10, 'carte : 10 nœuds');
check(overlaps(map.nodes).length === 0, 'carte : aucun chevauchement');
const cs04 = map.nodes.find(n => n.id === 'CS04')!, cs05 = map.nodes.find(n => n.id === 'CS05')!;
check(cs04.x === cs05.x && cs04.y !== cs05.y, 'carte : CS04 et CS05 empilées');
// Comme la carte du document d'étape 1 : l'habilitante et chaque transverse couvrent toute la chaîne,
// chacune sur sa ligne. Partagée, la largeur laissait croire qu'une transverse n'en couvrait qu'une partie.
{
  const chaine = map.nodes.filter(n => n.kind === 'capability');
  const gauche = Math.min(...chaine.map(n => n.x)), droite = Math.max(...chaine.map(n => n.x + n.w));
  const bandes = map.nodes.filter(n => n.kind === 'band');
  check(bandes.map(b => b.id).join() === 'CS03,CS09,CS10' && bandes.every(b => b.x === gauche && b.x + b.w === droite)
    && new Set(bandes.map(b => b.y)).size === bandes.length,
    'carte : CS03, CS09 et CS10 en couches pleine largeur, une par ligne');
}
check(map.edges.every(e => map.nodes.some(n => n.id === e.from) && map.nodes.some(n => n.id === e.to)), 'carte : arêtes résolues');
for (const cs of capabilities(ix)) {
  const f = focusLayout(ix, cs.id);
  check(overlaps(f.nodes).length === 0 && f.nodes.some(n => n.kind === 'sub'), `focus ${cs.id} : ${f.nodes.length} nœuds, aucun chevauchement`);
}
for (const wf of ix.byType.get('Workflow') ?? []) {
  const l = workflowLayout(ix, wf.id);
  const ov = overlaps(l.nodes.filter(n => n.kind === 'step'));
  check(ov.length === 0 && l.nodes.filter(n => n.kind === 'step').length === (wf as { nSteps: number }).nSteps, `flux ${wf.id} : étapes placées sans chevauchement`);
}

console.log("options d'affichage");
const DIRS: Direction[] = ['TB', 'LR', 'RL', 'BT'];
check(DEFAULT_OPTIONS.direction === null && DEFAULT_OPTIONS.curve === 'basis' && DEFAULT_OPTIONS.theme === 'charte',
  'par défaut : sens naturel de la vue, tracé arrondi, charte claire — celle des documents Word');
check(capabilityMapLayout(ix).direction === 'LR' && focusLayout(ix, 'CS01').direction === 'LR' && workflowLayout(ix, 'wf:brq').direction === 'TB',
  'sens naturel déclaré par chaque vue (carte et capacité LR, flux TB)');

const views: { name: string; layout: Layout }[] = [
  { name: 'carte', layout: capabilityMapLayout(ix) },
  { name: 'focus CS01', layout: focusLayout(ix, 'CS01') },
  { name: 'flux orientation', layout: workflowLayout(ix, 'wf:orientation') },
  { name: 'flux validation', layout: workflowLayout(ix, 'wf:validation') },
];
for (const v of views) {
  check(orient(v.layout, v.layout.direction) === v.layout, `${v.name} : le sens naturel ne recalcule rien`);
  for (const d of DIRS) {
    const o = orient(v.layout, d);
    // Une réorientation conserve le **rapport** de chaque arête au sens de lecture : celles qui le
    // suivaient le suivent encore, celles qui le traversaient le traversent encore. La vue capacité
    // en dépend — son arbre se lit dans le sens choisi, et l'entrée comme l'effet souverain
    // encadrent la capacité perpendiculairement.
    const axeNaturel = v.layout.direction === 'LR' || v.layout.direction === 'RL' ? 'h' : 'v';
    const axe = d === 'LR' || d === 'RL' ? 'h' : 'v';
    const perpendiculaire = axe === 'h' ? 'v' : 'h';
    const avant = new Map(v.layout.edges.map(e => [e.id, e.orientation]));
    const accordees = o.edges.every(e =>
      e.orientation === (avant.get(e.id) === axeNaturel ? axe : perpendiculaire));
    const ok = o.nodes.length === v.layout.nodes.length && o.edges.length === v.layout.edges.length
      && o.direction === d && overlaps(o.nodes).length === 0 && accordees;
    check(ok, `${v.name} → ${d} : ${o.nodes.length} nœuds replacés, aucun chevauchement, arêtes accordées`);
  }
  const ids = new Set(v.layout.nodes.map(n => n.id));
  check(orient(v.layout, 'RL').nodes.every(n => ids.has(n.id)), `${v.name} : aucun nœud perdu ni inventé`);
}

// le sens de lecture inverse réellement la chaîne : CS01 précède CS02, et le contraire en RL / BT
for (const d of DIRS) {
  const o = orient(capabilityMapLayout(ix), d);
  const at = (id: string) => { const n = o.nodes.find(x => x.id === id)!; return d === 'LR' || d === 'RL' ? n.x : n.y; };
  const rev = d === 'RL' || d === 'BT';
  check(rev ? at('CS01') > at('CS02') : at('CS01') < at('CS02'),
    `carte → ${d} : CS01 ${rev ? 'après' : 'avant'} CS02 dans le sens de lecture`);
}

console.log("cadre d'une capacité — entrée et effet souverain");
// L'arbre de lecture ne change pas. Ce que le document Word de capacité dit en plus est ajouté :
// ce qui déclenche la capacité, et l'effet souverain qu'elle produit.
const cadre01 = capabilityFraming(ix, 'CS01');
check(cadre01.entree.titre.startsWith('Entrée : ') && cadre01.effet.titre.startsWith('Effet souverain : '),
  'CS01 : les deux nœuds portent les intitulés du corpus');
check(cadre01.effet.desc === (ix.byId.get('CS01') as { effets: string[] }).effets.join(' · '),
  "l'effet énumère les effets attendus de la capacité, sans reformulation");
// le document écarte du nœud d'effet l'apport générique « toutes les capacités → CS10 »
check(cadre01.effet.lien === 'Fournit à CS02 · CS05 · CS06', `CS01 : ${cadre01.effet.lien} — la dépendance générique reste hors du nœud d'effet`);
check(cadre01.entree.lien === 'Reçoit de CS02 · CS03 · CS05 · CS06 · CS07', `CS01 : ${cadre01.entree.lien}`);
check(capabilities(ix).every(c => {
  const f = capabilityFraming(ix, c.id);
  return f.entree.titre.length > 0 && f.effet.titre.length > 0;
}), 'les dix capacités ont une entrée et un effet souverain');

const f01 = focusLayout(ix, 'CS01');
const cadres = f01.nodes.filter(n => n.kind === 'effect');
check(cadres.length === 2, 'la capacité est encadrée par son entrée et son effet souverain');
const boite = (id: string) => f01.nodes.find(n => n.id === id)!;
check(boite(`entry:CS01`).y < boite('CS01').y && boite('CS01').y < boite(`effect:CS01`).y,
  "l'entrée est au-dessus de la capacité, l'effet au-dessous");
check(cadres.every(n => !ix.byId.has(n.id)), "aucun cadre n'usurpe l'identifiant d'un nœud du graphe");
// l'arbre de lecture est intact : capacité, sous-capacités, workflows, services de la sélection
check(f01.nodes.some(n => n.kind === 'sub') && f01.nodes.some(n => n.kind === 'workflow')
  && f01.nodes.some(n => n.kind === 'service'),
  "l'arbre de lecture est conservé : sous-capacités, workflows et services habilitants");

// cliquer une sous-capacité ne doit déplacer ni la capacité, ni les sous-capacités, ni les workflows
const a1 = focusLayout(ix, 'CS01', 'CS01.1'), a2 = focusLayout(ix, 'CS01', 'CS01.5');
const fixe = (l: Layout) => l.nodes.filter(n => n.kind !== 'service').map(n => `${n.id}@${n.x},${n.y}`).join('|');
check(fixe(a1) === fixe(a2), "la sélection d'une sous-capacité ne déplace aucun nœud de l'arbre");

// chaque étape d'un flux porte le service qui l'enrichit — la colonne SENTINEL DEFENSE du document
const flux01 = workflowLayout(ix, 'wf:structuration');
const etapes = flux01.nodes.filter(n => n.kind === 'step');
const avecService = etapes.filter(n => ((n.data as { services: unknown[] }).services ?? []).length > 0);
check(etapes.every(n => {
  const pose = ((n.data as { services: unknown[] }).services ?? []).length;
  return pose === servicesOfStep(ix, n.id).length;
}), `structuration : les ${avecService.length} étapes enrichies sur ${etapes.length} portent exactement leurs services`);
check(avecService.every(n => {
  const v = (n.data as { services: { ref: string; label: string; valeur: string }[] }).services[0];
  return /^C\d\d$/.test(v.ref) && v.label.length > 0;
}), "chaque service cité l'est par sa référence Cnn et son intitulé du corpus");

// Fidélité aux logigrammes : une carte porte le contenu entier du service, pas son seul intitulé.
// Défaut signalé à l'usage : « Construction du plan de recherche » paraissait être tout le contenu de
// orientation C08, alors que le logigramme en énumère cinq éléments.
console.log('fidélité aux logigrammes');
{
  type Carte = { ref: string; workflow: string; bullets: string[]; valeur: string; etapes: { num: string }[]; issue?: { decision: string; label: string; parmi: number } };
  const fluxTous = (ix.byType.get('Workflow') ?? []).map(w => workflowLayout(ix, w.id));
  const portes = fluxTous.flatMap(l => l.nodes.filter(n => n.kind === 'step').flatMap(n => (n.data as { services: Carte[] }).services));
  const svcTous = (ix.byType.get('Service') ?? []) as { id: string; ref: string; workflow: string; bullets: string[]; valeur: string; steps: string[] }[];
  const attendu = svcTous.reduce((a, v) => a + v.steps.length, 0);
  check(portes.length === attendu && portes.every(c => {
    const v = svcTous.find(x => x.ref === c.ref && x.workflow === c.workflow);
    return v && c.bullets.join('|') === v.bullets.join('|') && c.valeur === v.valeur;
  }), `flux : les ${attendu} rattachements étape-service portent les éléments et la valeur ajoutée du logigramme, en entier`);
  check(fluxTous.every(l => overlaps(l.nodes.filter(n => n.kind === 'step')).length === 0),
    'flux : les étapes grandies par leur contenu ne se chevauchent pas');

  const f1 = focusLayout(ix, 'CS01', 'CS01.1');
  const c08 = f1.nodes.find(n => n.id === 'svc:orientation:C08')?.data as Carte | undefined;
  check(c08 && c08.bullets.length === 5 && c08.etapes.map(e => e.num).join() === '8A'
    && c08.issue?.decision === '7' && c08.issue.label === 'Plan de recherche' && c08.issue.parmi === 4,
    "focus : orientation C08 porte ses cinq éléments, l'étape 8A et l'issue « Plan de recherche » de la décision 7 (une sur quatre)");
  const c05 = f1.nodes.find(n => n.id === 'svc:orientation:C05')?.data as Carte | undefined;
  check(c05 && !c05.issue, "focus : un service d'étape ordinaire ne porte aucune issue de décision");
  const wfCard = f1.nodes.find(n => n.id === 'wf:orientation')?.data as { spec: string; controles: string[] };
  check(wfCard.spec === 'étapes 1 à 8C' && wfCard.controles.join(' | ') === 'Contrôle humain : ét. 6 | Gouvernance ou sécurité : ét. 5 | Décision : ét. 7 | Boucle : 8C vers 2',
    `focus : la carte de logigramme porte la plage et les contrôles du segment, comme le document de capacité (${wfCard.controles.join(' · ')})`);
  // toutes les capacités, toutes les sous-capacités : chaque service affiché porte les étapes qu'il enrichit
  let n = 0, ok = true;
  for (const c of capabilities(ix)) for (const s of subCapabilities(ix, c.id)) {
    const l = focusLayout(ix, c.id, s.id);
    for (const nd of l.nodes.filter(x => x.kind === 'service')) {
      n++;
      const d = nd.data as Carte, v = svcTous.find(x => x.id === nd.id)!;
      if (d.etapes.map(e => e.num).sort().join() !== [...v.steps].sort().join() || d.bullets.length !== v.bullets.length) ok = false;
    }
    if (overlaps(l.nodes).length) ok = false;
  }
  // entrée et effet : ce que chaque capacité voisine fournit, écrit dans le nœud comme dans le document
  const cad = capabilityFraming(ix, 'CS01');
  check(cad.entree.apports.join() === 'Reçoit de CS03 - Fonds interrogeable, situation de référence, informations consolidables,Reçoit de CS02 - Statut de validation des réponses rattachées à une question de recherche : seule une information validée est restituée au demandeur (validation : étape 16 ; orientation : étape 14),Reçoit de CS06 - Produit d\'analyse validé qui complète la réponse au demandeur (production : étape 12 ; orientation : étape 16A),Reçoit de CS05 · CS07 - Orientation : besoin de renseignement à couvrir (decision : étape 8 ; detection : étape 11)'
    && cad.effet.apports.join(' | ') === "Fournit à CS02 - Information qualifiée, identifiée et tracée | Fournit à CS05 - Danger immédiat signalé par une unité : compte rendu immédiat qui déclenche l'alerte | Fournit à CS06 - Question de recherche qui appelle une analyse, confiée à la production du renseignement (orientation : étape 16A ; production : étape 1)",
    "focus : l'entrée et l'effet disent ce que chaque capacité voisine fournit, comme le document de capacité");
  const svgs = [...capabilities(ix).map(c => layoutToSvg(focusLayout(ix, c.id), { title: c.id, colors: PALETTES.charte })),
    ...(ix.byType.get('Workflow') ?? []).map(w => layoutToSvg(workflowLayout(ix, w.id), { title: w.id, colors: PALETTES.charte }))];
  check(svgs.every(s => !/>undefined</.test(s)), "export SVG : aucun « undefined » à la place d'un texte (entrée et effet n'ont pas d'intitulé)");
  check(ok && n > 0, `focus : ${n} cartes de service sur les ${ix.byType.get('SubCapability')?.length} sous-capacités, chacune avec ses étapes et ses éléments, sans chevauchement`);
}

console.log('garanties transverses');
const gars = ix.byType.get('Guarantee') ?? [];
check(gars.length === 7, `${gars.length} garanties du cadrage`);
const mat = guaranteesLayout(ix);
const cellules = mat.nodes.filter(n => n.kind === 'cell');
// la matrice est complète par construction : autant de cellules que d'arêtes GUARANTEES du graphe
check(cellules.length === ix.graph.edges.filter((e: { type: string }) => e.type === 'GUARANTEES').length,
  `${cellules.length} cellules = autant que d'arêtes GUARANTEES — aucune case inventée, aucune oubliée`);
check(cellules.length === capabilities(ix).length * gars.length,
  `matrice pleine : ${capabilities(ix).length} capacités × ${gars.length} garanties`);
check(overlaps(mat.nodes).length === 0, 'garanties : aucun chevauchement');
check(mat.edges.length === 0, "la matrice ne trace aucun lien : elle se lit en lignes et en colonnes");
// une cellule n'est pas un nœud du graphe : elle ne doit jamais prétendre en être un
check(cellules.every(c => !ix.byId.has(c.id)), "aucune cellule n'usurpe l'identifiant d'un nœud du graphe");
check(mat.nodes.filter(n => n.kind !== 'cell').every(n => ix.byId.has(n.id)),
  'les en-têtes de la matrice sont, eux, de vrais nœuds — capacités et garanties');

const etats = cellules.reduce((a: Record<string, number>, c) => {
  const s = String((c.data as { statut: string }).statut); a[s] = (a[s] ?? 0) + 1; return a;
}, {});
check(etats.portee + etats.deleguee + etats.aconfirmer === cellules.length,
  `états lus dans le texte du corpus : ${etats.portee} portées, ${etats.deleguee} assurées ailleurs, ${etats.aconfirmer} à confirmer`);
check(guaranteeStatus('Assurée par CS09.') === 'deleguee' && guaranteeStatus('Non portée ; À confirmer avec les parties prenantes.') === 'deleguee',
  "« Assurée par… » et « Non portée… » se lisent « assurée ailleurs »");
check(guaranteeStatus('Formats : À confirmer avec les parties prenantes.') === 'aconfirmer',
  '« À confirmer » se lit ainsi même au milieu d\'une phrase');
check(guaranteeStatus('Chiffrement local (collecte, service C03).') === 'portee', 'un texte qui cite un service porte la garantie');
// CS09 est la capacité de gouvernance : elle ne peut pas déléguer une garantie à elle-même
check(guaranteesOf(ix, 'CS09').every(c => c.status !== 'deleguee'),
  'CS09 ne délègue aucune garantie : elle est celle à qui les autres délèguent');

console.log('réserves du corpus');
// Une réserve est portée par le corpus, jamais rédigée par l'écran. Elle qualifie une propriété
// (maturite), un type de nœud (Capability, Indicator, DecisionSheet) ou une clé de meta (emptyTypes).
const notes = ix.graph.meta.notes ?? {};
for (const clef of ['maturite', 'Capability', 'Indicator', 'DecisionSheet', 'emptyTypes']) {
  check(typeof notes[clef] === 'string' && notes[clef].length > 40, `réserve « ${clef} » publiée dans meta.notes`);
}
check(notes.maturite.includes("n'est pas établi par le corpus"),
  "la réserve de maturité dit que le niveau atteint n'est pas établi");
check(notes.Indicator.includes('doctrine'),
  'la réserve des indicateurs renvoie les cibles à la doctrine, pas à l\'outil');
// une réserve doit désigner un type de nœud ou d'arête, une propriété ou une clé de meta qui existe,
// sinon elle ne s'afficherait jamais
const TYPES = new Set([...ix.byType.keys()]);
for (const clef of Object.keys(notes)) {
  const propriete = ix.graph.nodes.some(n => clef in (n as object));
  const arete = ix.graph.edges.some(e => e.type === clef);
  check(TYPES.has(clef as never) || propriete || arete || clef in ix.graph.meta,
    `« ${clef} » désigne un type, une propriété ou une clé de meta qui existe`);
}
const layers = ix.graph.meta.emptyLayers ?? [];
check(layers.length === 4, `${layers.length} couches déclarées vides, décrites`);
check(layers.flatMap(l => l.types).sort().join() === [...ix.graph.meta.emptyTypes].sort().join(),
  'les couches couvrent exactement les types déclarés vides, sans en oublier ni en inventer');
check(ix.graph.meta.emptyTypes.every(t => !TYPES.has(t as never)),
  'aucun nœud des types déclarés vides : le dépôt reste générique');

console.log('empreinte structurelle des capacités');
// Ces nombres sont des dénombrements d'arêtes, pas des notes. Ce qui les rend défendables devant
// l'institution, c'est qu'ils se recomposent : la somme retombe sur les totaux affichés à l'accueil.
const empreintes = capabilities(ix).map(c => ({ id: c.id, ...capabilityCounts(ix, c.id) }));
check(empreintes.reduce((s, e) => s + e.workflows, 0) === (ix.byType.get('Workflow')?.length ?? 0),
  `les workflows propres des capacités font les ${ix.byType.get('Workflow')?.length} du corpus, sans recouvrement`);
check(empreintes.reduce((s, e) => s + e.services, 0) === (ix.byType.get('Service')?.length ?? 0),
  `les services des capacités font les ${ix.byType.get('Service')?.length} du corpus, sans recouvrement`);
check(empreintes.reduce((s, e) => s + e.subs, 0) === (ix.byType.get('SubCapability')?.length ?? 0),
  `les sous-capacités font les ${ix.byType.get('SubCapability')?.length} du corpus`);
check(empreintes.every(e => e.open <= e.points), 'les points ouverts sont un sous-ensemble des points concernés');
// `CONCERNS` part aussi des fiches de décision : sans filtre de type, une fiche était rendue parmi les
// points et comptée comme un point ouvert, puisqu'elle ne porte pas de nature.
check(capabilities(ix).every(c => pointsConcerning(ix, c.id).every(p => p.type === 'ArchitecturePoint')),
  'aucune fiche de décision ne se glisse parmi les points d\'architecture');
check(sheetsConcerning(ix, 'CS09').length === 1 && pointsConcerning(ix, 'CS09').length === 18,
  `CS09 : 18 points d'architecture et 1 fiche, comptés séparément`);
const cs01 = empreintes.find(e => e.id === 'CS01')!;
check(cs01.subs === 7 && cs01.workflows === 4 && cs01.services === 59,
  `CS01 : ${cs01.subs} sous-capacités, ${cs01.workflows} workflows, ${cs01.services} services`);
// CS10 appelle des workflows d'autres capacités : la vue focus les marque « autre capacité », le compte
// les sépare — les additionner ferait compter deux fois le même workflow entre deux capacités.
const cs10 = empreintes.find(e => e.id === 'CS10')!;
check(cs10.external > 0 && cs10.workflows < cs10.external,
  `CS10 : ${cs10.workflows} workflow propre et ${cs10.external} d'autres capacités, comptés à part`);
// CS03 a porté le point des passages entre logigrammes tant qu'il était ouvert ; il est tranché depuis le
// 12 octobre 2026 (carte des flux complétée, passages nommés) : la mémoire nationale n'a plus de point ouvert
check(empreintes.find(e => e.id === 'CS03')!.open === 0
  && pointsConcerning(ix, 'CS03').some(p => p.label.startsWith('Passages entre logigrammes') && p.kind === 'Décision prise'),
  'CS03 : aucun point ouvert ; le point des passages entre logigrammes y figure, tranché');

const wStruct = workflowCounts(ix, 'wf:structuration');
check(wStruct.steps === stepsOf(ix, 'wf:structuration').length && wStruct.services === 14,
  `structuration : ${wStruct.steps} étapes, ${wStruct.services} services, ${wStruct.points} point concerné`);

console.log('registre des points d\'architecture');
const pts = architecturePoints(ix);
check(pts.length === ix.byType.get('ArchitecturePoint')!.length, `les ${pts.length} points sont tous au registre`);
check(pts.every((p, i) => i === 0 || pts[i - 1].order <= p.order), "les points sont dans l'ordre du corpus");
check(pts.every(p => concernedBy(ix, p.id).length > 0), 'chaque point concerne au moins un objet du graphe');

const reg = registryLayout(ix);
const cartes = reg.nodes.filter(n => n.kind === 'point');
const natures = reg.nodes.filter(n => n.kind === 'phase');
check(cartes.length === pts.length, `le registre pose une carte par point (${cartes.length})`);
check(new Set(pts.map(p => p.kind)).size === natures.length, `${natures.length} natures, une bande par nature`);
check(reg.edges.length === 0, "le registre n'invente aucun lien : les relations sont dans le panneau");
check(overlaps(reg.nodes).length === 0, 'registre : aucun chevauchement');
// chaque bande de nature couvre verticalement les cartes de son groupe, et elles seules
for (const b of natures) {
  const kind = String((b.data as { label: string }).label).split(' (')[0];
  const miennes = cartes.filter(c => (c.data as { kind: string }).kind === kind);
  check(miennes.length > 0 && miennes.every(c => c.y >= b.y && c.y + c.h <= b.y + b.h),
    `bande « ${kind} » : ses ${miennes.length} cartes sont dans sa hauteur, et aucune autre`);
}

// L'étendue affichée est un dénombrement d'arêtes du graphe, pas une note. `CONCERNS` a deux origines :
// les points eux-mêmes et les fiches de décision — le registre ne compte que celles du point, sinon un
// point instruit paraîtrait plus étendu du seul fait d'avoir une fiche.
const total = pts.reduce((s, p) => s + concernedBy(ix, p.id).length, 0);
const depuisPoints = ix.graph.edges.filter((e: { type: string; from: string }) =>
  e.type === 'CONCERNS' && ix.byId.get(e.from)?.type === 'ArchitecturePoint');
check(total === depuisPoints.length,
  `étendue du registre : ${total} liens CONCERNS partant d'un point (sur ${ix.graph.edges.filter((e: { type: string }) => e.type === 'CONCERNS').length} au total, le reste part des fiches)`);
check(cartes.every(c => {
  const d = c.data as { num: string; concerne: { n: number }[] };
  return d.concerne.reduce((s, x) => s + x.n, 0) === concernedBy(ix, `point:${d.num}`).length;
}), 'chaque carte annonce exactement le nombre d\'objets qu\'elle concerne');
const p8 = concernCounts(ix, 'point:8');
check(p8.every((c, i) => i === 0 || p8[i - 1].n >= c.n), 'le dénombrement est trié du plus étendu au moins étendu');

// une fiche de décision n'instruit qu'un point encore ouvert — même règle que build_graph.js
const avecFiche = pts.filter(p => sheetOf(ix, p.id));
check(avecFiche.length > 0 && avecFiche.every(p => p.kind !== 'Décision prise'),
  `${avecFiche.length} points instruits par une fiche, aucun déjà tranché`);
check(cartes.filter(c => (c.data as { instruit: boolean }).instruit).length === avecFiche.length,
  'le registre signale la fiche de décision sur ces cartes-là, et sur aucune autre');

console.log('Phase 0');
// La Phase 0 est une proposition rattachée au cadre d'architecture — pas la trajectoire, pas un budget.
const prog = programme(ix);
check(!!prog && prog.duree > 0, `programme de la Phase 0 présent (${prog?.duree} mois)`);
check(ix.graph.meta.emptyTypes.includes('RoadmapItem') && !ix.byType.has('RoadmapItem' as never),
  "RoadmapItem reste vide : la Phase 0 ne remplit pas la trajectoire");
const tout = JSON.stringify(ix.graph.nodes.filter(n => ['Programme', 'Workstream', 'Deliverable', 'Gate'].includes(n.type)));
check(!/FCFA|\bMd\b|€|\bM FCFA\b|budget de base|réserve contrôlée/i.test(tout), 'aucun montant ni poste budgétaire dans les nœuds de la Phase 0');
const wss = workstreams(ix), gts = gates(ix);
check(wss.every(w => w.debut >= 1 && w.fin <= (prog?.duree ?? 0) && w.debut <= w.fin), `${wss.length} composantes, calendrier dans les ${prog?.duree} mois`);
// chaque point encore ouvert du registre est instruit par au moins une composante — build_graph.js le garantit, on le relit
const ouverts = pts.filter(p => p.kind !== 'Décision prise');
const traites = ouverts.filter(p => (ix.inn.get(p.id) ?? []).some(e => e.type === 'ADDRESSES'));
check(traites.length === ouverts.length, `les ${ouverts.length} points ouverts sont tous instruits par une composante`);
// chaque livrable est exigé par exactement un jalon, et produit par au moins une composante
const livr = ix.byType.get('Deliverable') ?? [];
check(livr.length > 0 && livr.every(d => gts.filter(g => requiredBy(ix, g.id).some(x => x.id === d.id)).length === 1),
  `${livr.length} livrables, chacun exigé par un seul jalon`);
check(livr.every(d => (ix.inn.get(d.id) ?? []).some(e => e.type === 'PRODUCES')), 'chaque livrable est produit par une composante');
// le mois d'un jalon est la fin de la dernière composante qui le nourrit : relu depuis les arêtes
check(gts.every(g => g.mois === Math.max(...feedersOf(ix, g.id).map(w => w.fin))),
  "le mois de chaque jalon = fin de la dernière composante qui produit ce qu'il exige");
check(gts.every((g, i) => i === 0 || g.mois >= gts[i - 1].mois), 'les jalons se suivent dans le temps');

const ph0 = phase0Layout(ix);
check(overlaps(ph0.nodes).length === 0, 'Phase 0 : aucun chevauchement');
check(ph0.edges.length === 0, "Phase 0 : aucun lien dessiné — le rattachement se lit dans l'inspecteur");
check(ph0.nodes.filter(n => n.kind === 'phase').length === prog?.duree, 'chaque mois a son en-tête, dans le bloc de son jalon');
const barre = (id: string) => ph0.nodes.find(n => n.id === id)!;
// une colonne par mois, la même d'un bloc à l'autre : les blocs mis bout à bout redonnent le calendrier
const xMois = new Map<number, number>();
const colonnesStables = ph0.nodes.filter(n => n.kind === 'phase').every(n => {
  const m = Number(String((n.data as { label: string }).label).slice(1));
  if (!xMois.has(m)) xMois.set(m, n.x);
  return xMois.get(m) === n.x;
});
check(colonnesStables && xMois.size === prog?.duree, 'une colonne par mois, alignée dans tous les blocs');
const colonne = (m: number) => ({ x: xMois.get(m)!, w: barre(`mois:ph0:g0:1`).w });
check(wss.every(w => barre(w.id).x === colonne(w.debut).x && barre(w.id).x + barre(w.id).w === colonne(w.fin).x + colonne(w.fin).w),
  'chaque barre couvre exactement ses mois');
// un bloc par jalon : ses mois, ses composantes, le jalon en bandeau sur sa fenêtre, ses livrables dessous
check(ph0.chapters?.length === gts.length, `un bloc de lecture par jalon (${ph0.chapters?.length})`);
const blocs = ph0.chapters ?? [];
check(blocs.every((c, i) => {
  const ns = c.nodes.map(barre);
  const suivant = blocs[i + 1]?.nodes.map(barre) ?? [];
  const bas = Math.max(...ns.map(n => n.y + n.h));
  return suivant.every(n => n.y > bas);
}), 'les blocs descendent en escalier, sans se recouvrir verticalement');
check(gts.every(g => {
  const bande = barre(g.id);
  return bande.x + bande.w === colonne(g.mois).x + colonne(g.mois).w;
}), 'chaque jalon se termine dans la colonne de son mois');
check(livr.every(d => {
  const bloc = blocs.find(c => c.nodes.includes(d.id));
  const g = bloc && barre(bloc.nodes.find(id => id.startsWith('ph0:g'))!);
  const n = barre(d.id);
  return !!g && n.y > g.y && n.x >= g.x && n.x + n.w <= g.x + g.w;
}), 'chaque livrable est rangé sous son jalon, dans la largeur de sa fenêtre');
// la révélation va jalon par jalon : un pas par bloc, rien ne s'affiche d'un seul coup
const etapesPh0 = buildRevealSteps(ph0);
const vus = new Set(etapesPh0.flatMap(e => e.nodes));
check(etapesPh0.length === gts.length && ph0.nodes.every(n => vus.has(n.id)),
  `Phase 0 : ${etapesPh0.length} pas de lecture, un par jalon, qui couvrent tout le calendrier`);
check(etapesPh0.every((e, i) => e.nodes.includes(gts[i].id)), "chaque pas porte son jalon, dans l'ordre");
// portée : un dénombrement d'arêtes, rendu une seule fois pour l'écran et l'export
const c2 = reachCounts(ix, 'ph0:c2');
check(reachLabel(c2) === '8 points · 4 logigrammes · 4 indicateurs', `portée de la composante 2 : « ${reachLabel(c2)} »`);
const ph0Svg = layoutToSvg(ph0, { title: 'Phase 0', colors: PALETTES.charte });
check(ph0Svg.includes('Livrable 1') && ph0Svg.includes('◆ M5') && ph0Svg.includes(reachLabel(c2)), "l'export SVG porte les mêmes badges et la même portée qu'à l'écran");

console.log('fiches');
// Chaque carte doit être aussi fournie que celle d'une capacité : la fiche rassemble ce que le graphe
// relie à l'objet, avec les textes du corpus. Rien n'y est rédigé.
const titres = (id: string) => ficheOf(ix, id).map(x => x.titre);
const f8b = ficheOf(ix, 'step:orientation:5');
const apport = f8b.find(x => x.titre.startsWith('Ce que la plateforme apporte'));
check(!!apport && apport.items.some(i => i.badge === 'orientation C05' && (i.liste ?? []).length === 5 && !!i.note),
  "étape : les services habilitants avec leur contenu complet et leur valeur ajoutée");
check(titres('step:orientation:8B').includes('Sous-capacité réalisée') && titres('step:orientation:8B').includes('Place dans le logigramme'),
  "étape : sa place dans le workflow et la sous-capacité qu'elle réalise");
const decisions = ix.graph.nodes.filter((n): n is import('../src/graph/types').Step => n.type === 'Step' && n.decision);
check(decisions.every(d => titres(d.id).some(t => t.startsWith('Issues de la décision : '))),
  `les ${decisions.length} décisions annoncent leurs issues, comme la cellule des documents Word`);
check(indicatorsAtStep(ix, ix.byId.get('step:orientation:8B') as import('../src/graph/types').Step).some(i => i.label === 'Part des besoins couverts par le fonds existant'),
  "un indicateur est rattaché à l'étape que son point de mesure cite");
// « étape 1 » ne doit capturer ni « étape 17 » ni « étape 16A »
const auPas1 = indicatorsAtStep(ix, ix.byId.get('step:orientation:1') as import('../src/graph/types').Step);
check(auPas1.length > 0 && auPas1.every(i => /(?:étape|décision)\s+1(?![0-9A-Za-z])/i.test(i.at)),
  `« étape 1 » ne capture ni « étape 17 » ni « étape 16A » (${auPas1.length} indicateur)`);
const sansFiche = ix.graph.nodes.filter(n => ['Step', 'Service', 'Workflow', 'SubCapability', 'Workstream', 'Gate', 'Deliverable'].includes(n.type) && !ficheOf(ix, n.id).length);
check(sansFiche.length === 0, `toute étape, service, workflow, sous-capacité et objet de la Phase 0 a une fiche${sansFiche.length ? ' — ' + sansFiche.slice(0, 3).map(n => n.id).join(', ') : ''}`);
const vides = ix.graph.nodes.filter(n => ['Capability', 'SubCapability', 'Workflow', 'Step', 'Service', 'ArchitecturePoint', 'Workstream', 'Deliverable', 'Gate'].includes(n.type) && !summaryOf(n));
check(vides.length <= ix.graph.nodes.filter(n => n.type === 'Step' && !n.desc).length,
  "chaque relation se lit avec son résumé tiré du corpus (seules les étapes sans description n'en ont pas)");
check(titres('ph0:c2').includes("Points d'architecture instruits") && ficheOf(ix, 'ph0:c2').find(x => x.titre === "Points d'architecture instruits")!.items.every(i => !!i.texte),
  'composante : les points instruits avec leur texte intégral');
check(titres('wf:orientation').includes("Mis à l'épreuve en Phase 0 par"), "workflow : la composante de la Phase 0 qui le met à l'épreuve");
// le détail du dossier de projet : sur chaque composante, et sur le jalon final (conditions Go / No-Go)
const avecDossier = [...wss, ...gts].filter(x => x.dossier.length > 0).map(x => x.id);
check(wss.every(w => w.dossier.length > 0) && avecDossier.includes('ph0:g4'),
  `dossier : les ${wss.length} composantes et le jalon final portent le détail du dossier de projet`);
check(!!ix.graph.meta.notes?.dossier, 'la réserve « dossier » accompagne ce détail');

console.log("passages entre logigrammes et parcours d'une capacité");
const passes = ix.graph.edges.filter(e => e.type === 'PASSES_TO');
check(passes.length > 0, `${passes.length} passages entre logigrammes`);
// la règle de la table : chaque passage relie deux logigrammes différents et se justifie par le texte d'une étape
check(passes.every(e => {
  const a = ix.byId.get(e.from) as Step | undefined, b = ix.byId.get(e.to) as Step | undefined;
  const porte = e.cote === 'de' ? a : b;
  return !!a && !!b && a.workflow !== b.workflow && !!e.cite && !!porte && `${porte.label} : ${porte.desc}`.includes(e.cite);
}), 'chaque passage relie deux logigrammes et sa citation figure mot pour mot dans le texte de l\'étape qui la porte');
check(passes.every(e => e.de === (ix.byId.get(e.from) as Step).capability && e.vers === (ix.byId.get(e.to) as Step).capability),
  'les capacités portées par un passage sont celles de ses deux étapes');
check(ix.graph.nodes.filter(n => n.type === 'Step').every(s => (s as Step).capability && ix.byId.get((s as Step).capability)?.type === 'Capability'),
  'chaque étape porte sa capacité (calculée à l\'export)');
const hors = passes.filter(e => e.hors);
check(hors.length === 0, `${hors.length} passage hors des flux déclarés : la carte des flux et les logigrammes concordent`);
check(architecturePoints(ix).some(p => p.label.startsWith('Passages entre logigrammes') && p.kind === 'Décision prise'),
  'le registre garde le point des passages entre logigrammes, tranché : les écarts relevés ont été résorbés');
const nus = ix.graph.edges.filter(e => e.type === 'DEPENDS_ON' && !e.all && e.nature !== 'transverse' && e.passages === 0);
check(ix.graph.edges.filter(e => e.type === 'DEPENDS_ON').every(e => typeof e.passages === 'number'), 'chaque flux déclaré compte ses passages');
check(nus.length === 0, 'chaque flux déclaré entre capacités est nommé par au moins un passage');
check(ix.graph.edges.some(e => e.type === 'PASSES_TO' && e.from === 'step:brq:13' && e.to === 'step:decision:2'),
  'CS06 vers CS07 : le BRQ officiellement disponible entre dans la consolidation de la situation');
check(!!ix.graph.meta.notes?.PASSES_TO, 'la réserve « PASSES_TO » accompagne les passages');

const p01 = parcoursOf(ix, 'CS01');
check(p01.lanes.map(l => l.wf.key).join() === 'orientation,collecte,offline,qualification',
  'CS01 : un couloir par logigramme, dans l\'ordre de lecture des sous-capacités');
check(p01.internes.some(p => p.from.id === 'step:collecte:12' && p.to.id === 'step:qualification:1'),
  'CS01 : la collecte passe à la qualification (étape 12 vers étape 1)');
check(p01.sorties.some(p => p.from.id === 'step:qualification:12' && p.to.id === 'step:structuration:1' && p.to.capability === 'CS02'),
  'CS01 : la sortie de la qualification va à la structuration, dans CS02');
check(p01.entrees.some(p => p.from.id === 'step:validation:16' && p.to.id === 'step:orientation:14'),
  'CS01 : le statut de validation des réponses revient de CS02 à l\'évaluation de la couverture');
check(p01.entrees.some(p => p.from.id === 'step:decision:8') && p01.entrees.some(p => p.from.id === 'step:detection:11'),
  'CS01 : orientée par l\'aide à la décision (étape 8) et par la détection (étape 11), comme le dit le flux déclaré');
check(parcoursOf(ix, 'CS06').sansPassage.length === 0 && parcoursOf(ix, 'CS06').sorties.some(p => p.to.capability === 'CS07'),
  'CS06 : aucun flux déclaré sans passage ; la sortie vers CS07 est nommée');
check(parcoursOf(ix, 'CS10').continuations.some(c => c.sens === 'entree' && c.to.workflow === 'homologation'),
  'CS10 : le logigramme d\'homologation arrive de CS09 (son propre flux franchit la frontière)');
for (const cs of capabilities(ix)) {
  const L = parcoursLayout(ix, cs.id), P = parcoursOf(ix, cs.id);
  const ids = new Set(L.nodes.map(n => n.id));
  check(overlaps(L.nodes).length === 0 && L.edges.every(e => ids.has(e.from) && ids.has(e.to))
    && P.lanes.every(l => l.steps.every(s => ids.has(s.id))) && ids.size === L.nodes.length,
    `${cs.id} : parcours sans chevauchement, chaque étape de la capacité y figure, chaque lien a ses deux bouts`);
}
// la qualification commence sous l'étape de la collecte qui lui passe la main
const y = (id: string) => parcoursLayout(ix, 'CS01').nodes.find(n => n.id === id)!.y;
check(y('step:qualification:1') > y('step:collecte:12'), "le rang d'une étape tient compte du passage qui l'alimente");
const portail = parcoursLayout(ix, 'CS01').nodes.find(n => n.id === 'step:structuration:1');
check(portail?.kind === 'portal' && (portail.data as { kicker: string }).kicker.startsWith('Vers CS02'),
  'les sorties disent vers quelle capacité et quel logigramme');

console.log('export SVG');
for (const mode of ['charte', 'sombre'] as const) {
  const out = layoutToSvg(capabilityMapLayout(ix), { title: 'Carte des capacités', colors: PALETTES[mode] });
  const { width, height } = svgSize(capabilityMapLayout(ix));
  check(out.startsWith('<svg') && out.endsWith('</svg>') && out.includes(`width="${width}"`) && out.includes(`height="${height}"`),
    `SVG ${mode} : document complet, ${Math.round(width)}×${Math.round(height)}`);
  check(out.includes(PALETTES[mode].bg) && !out.includes('var(--sd-'),
    `SVG ${mode} : couleurs en clair, aucune variable CSS non résolue`);
}
const oriented = layoutToSvg(orient(workflowLayout(ix, 'wf:orientation'), 'LR'), { title: 'Flux', colors: PALETTES.charte });
check(oriented.includes('<rect') && !/x="-\d/.test(oriented), 'SVG réorienté : aucune coordonnée hors cadre');
const css = cssVariables();
check(css.includes(':root {') && css.includes('[data-theme="sombre"]') && css.includes(PALETTES.charte.bg) && css.includes(PALETTES.sombre.bg),
  'variables CSS : les deux thèmes déclarés depuis PALETTES');
// Le premier rendu, avant toute lecture des préférences, prend ce que porte `:root`. Si `:root` ne
// portait pas le thème par défaut, la page s'afficherait dans l'autre puis basculerait — le
// clignotement d'une seconde constaté à chaque rafraîchissement.
const racine = css.slice(0, css.indexOf('\n'));
check(racine.includes(PALETTES[DEFAULT_OPTIONS.theme].bg) && !racine.includes('data-theme'),
  `:root porte le thème par défaut (${DEFAULT_OPTIONS.theme}) : aucun clignotement au chargement`);

console.log(failed ? `\n${failed} contrôle(s) en échec` : '\nTous les contrôles passent');
process.exit(failed ? 1 : 0);
