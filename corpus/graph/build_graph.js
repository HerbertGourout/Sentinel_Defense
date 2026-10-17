#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Blueprint Graph Model V1 : export mécanique du corpus en un graphe typé.
 *
 *   node build_graph.js            → écrit graph.json à côté de ce script
 *   node build_graph.js --check    → vérifie seulement (références, intégrité), n'écrit rien
 *
 * Sources (une seule vérité, rien n'est ressaisi ici) :
 *   ../archi/content.js                  L1 (capacités), L2 (sous-capacités), MATRIX (workflows), DEPS, POINTS
 *   ../archi/map_services.js             rattachement services → sous-capacités (parseWf / build)
 *   ../dump/<workflow>.json              étapes, flux, décisions, boucles, services, indicateurs, zones (mermaid2docx --dump)
 *   ../archi/fiches_content.js           garanties transverses, niveaux de maturité
 *   ../archi/flows/flows_design.js       ordre et phases de lecture par capacité
 *   ../archi/agentique/agentique_content.js   équipes d'agents, couches de plateforme
 *   ../archi/analytique/analytique_content.js maillons, familles de tableaux de bord, tableaux de bord, indicateurs de bout en bout
 *   ../archi/analytique/analytique_data.json  rattachement indicateur → famille / maillon (compute_analytique.js)
 *   ../archi/decisions_content.js        fiches de décision
 *   ../archi/projet_content.js           constat et Phase 0 du dossier de projet (sans budget)
 *   ../archi/passages_content.js         passages d'un logigramme à l'autre, justifiés par le texte des étapes
 *
 * Le schéma (types de nœuds et d'arêtes, conventions d'identifiants) est décrit dans schema.md.
 * Toute référence « <workflow> Cnn » citée dans les textes est résolue contre les dumps ; une référence
 * non résolue fait échouer l'export : le graphe ne contient jamais de lien inventé.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CT = require(path.join(ROOT, 'archi/content.js'));
const MS = require(path.join(ROOT, 'archi/map_services.js'));
const FI = require(path.join(ROOT, 'archi/fiches_content.js'));
const FD = require(path.join(ROOT, 'archi/flows/flows_design.js'));
const AG = require(path.join(ROOT, 'archi/agentique/agentique_content.js'));
const AN = require(path.join(ROOT, 'archi/analytique/analytique_content.js'));
const DEC = require(path.join(ROOT, 'archi/decisions_content.js'));
const PJ = require(path.join(ROOT, 'archi/projet_content.js'));
const PA = require(path.join(ROOT, 'archi/passages_content.js'));
const RES = require(path.join(ROOT, 'reserves.js'));
const ANDATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'archi/analytique/analytique_data.json'), 'utf8'));

const CHECK_ONLY = process.argv.includes('--check');
const OUT = path.join(__dirname, 'graph.json');

const WF_KEYS = Object.keys(MS.DOCS);
const dumps = {};
for (const k of WF_KEYS) dumps[k] = JSON.parse(fs.readFileSync(path.join(ROOT, 'dump', k + '.json'), 'utf8'));
// passages entre logigrammes : résolus d'emblée, car la capacité de chaque étape en dépend
const PASS = PA.resoudre(dumps);

// ---------------------------------------------------------------------------
// Graphe : nœuds et arêtes typés, identifiants stables et lisibles
// ---------------------------------------------------------------------------
const nodes = new Map();
const edges = [];
const problems = [];

function node(id, type, props) {
  if (nodes.has(id)) { problems.push(`nœud dupliqué : ${id}`); return nodes.get(id); }
  const n = { id, type, ...props };
  nodes.set(id, n);
  return n;
}
function edge(type, from, to, props = {}) {
  edges.push({ type, from, to, ...props });
}

// Identifiants
const ID = {
  cs: (id) => id,                                  // CS01
  sub: (id) => id,                                 // CS01.1
  wf: (k) => `wf:${k}`,                            // wf:orientation
  step: (k, num) => `step:${k}:${num}`,            // step:orientation:8A
  svc: (k, ref) => `svc:${k}:${ref}`,              // svc:orientation:C01
  ind: (k, i) => `ind:${k}:${i + 1}`,              // ind:orientation:1
  zone: (k, i) => `zone:${k}:${i + 1}`,            // zone:orientation:1
  e2e: (n) => `e2e:${n}`,                          // e2e:1
  team: (id) => `team:${id}`,                      // team:T1
  layer: (n) => `layer:${n}`,                      // layer:1
  fam: (id) => `fam:${id}`,                        // fam:F1
  dash: (n) => `dash:${n}`,                        // dash:1
  maillon: (id) => `maillon:${id}`,                // maillon:M1
  point: (n) => `point:${n}`,                      // point:1
  gar: (key) => `gar:${key}`,                      // gar:souverainete
  fd: (n) => `fd:${n}`,                            // fd:1
  ph0: (id) => `ph0:${id}`,                        // ph0:c1, ph0:d1, ph0:g0, ph0:programme
};

// ---------------------------------------------------------------------------
// Résolution des références textuelles « <workflow> Cnn[–Cmm][, Cnn…] »
// ---------------------------------------------------------------------------
const REF_RE = new RegExp(`\\b(${WF_KEYS.join('|')})\\s+(C\\d\\d(?:\\s*[–-]\\s*C\\d\\d)?(?:\\s*,\\s*C\\d\\d(?:\\s*[–-]\\s*C\\d\\d)?)*)`, 'g');
function serviceRefs(text, where) {
  const out = [];
  for (const m of (text || '').matchAll(REF_RE)) {
    const k = m[1];
    for (const part of m[2].split(/\s*,\s*/)) {
      const r = part.match(/^C(\d\d)\s*(?:[–-]\s*C(\d\d))?$/);
      if (!r) continue;
      const a = +r[1], b = r[2] ? +r[2] : a;
      for (let n = a; n <= b; n++) {
        const ref = 'C' + String(n).padStart(2, '0');
        if (dumps[k].services.some(s => s.ref === ref)) out.push(ID.svc(k, ref));
        else problems.push(`${where} : référence inconnue ${k} ${ref}`);
      }
    }
  }
  return [...new Set(out)];
}
const csRefs = (text) => [...new Set([...(text || '').matchAll(/\bCS\d\d(?:\.\d)?\b/g)].map(m => m[0]))];
const maillonRefs = (text) => [...new Set([...(text || '').matchAll(/\bM(?:\d|T)\b/g)].map(m => m[0]))];

// ---------------------------------------------------------------------------
// Niveau 1 et 2 : capacités, sous-capacités, dépendances, garanties, maturité
// ---------------------------------------------------------------------------
for (const [key, label] of FI.GARANTIES) node(ID.gar(key), 'Guarantee', { label });

for (const cs of CT.L1) {
  const fiche = FI.FICHES[cs.id] || {};
  const design = FD[cs.id] || {};
  node(ID.cs(cs.id), 'Capability', {
    label: cs.nom, kind: cs.type, objectif: cs.objectif, beneficiaires: cs.beneficiaires, effets: cs.effets,
    enonce: fiche.enonce || '', apport: fiche.apport || [], conditions: fiche.conditions || [], hypothese: fiche.hypothese || '',
    maturite: (FI.MATURITE[cs.id] || []).map((desc, i) => ({ niveau: i + 1, nom: FI.NIVEAUX[i], desc })),
    slug: design.slug || '', entree: design.entree || null, effet: design.effet || null,
    ordreLecture: design.ordre || CT.L2[cs.id].map(s => s.id),
    phases: (design.zones || []).map(z => ({ at: z.at, label: z.label })),
  });
  for (const key of Object.keys(fiche.garanties || {})) {
    if (!nodes.has(ID.gar(key))) { problems.push(`${cs.id} : garantie inconnue ${key}`); continue; }
    edge('GUARANTEES', ID.cs(cs.id), ID.gar(key), { text: fiche.garanties[key] });
  }
  for (const sub of CT.L2[cs.id]) {
    node(ID.sub(sub.id), 'SubCapability', { label: sub.nom, desc: sub.desc, wf: sub.wf, capability: cs.id });
    edge('HAS_SUBCAPABILITY', ID.cs(cs.id), ID.sub(sub.id), { order: CT.L2[cs.id].indexOf(sub) + 1 });
  }
}
// « toutes » = les dix capacités ; « CS07 · CS05 » = plusieurs sources
const ALL_CS = CT.L1.map(c => c.id);
const csList = (text) => /\btoutes\b/i.test(text) ? ALL_CS : csRefs(text);
for (const d of CT.DEPS) {
  for (const from of csList(d.de)) for (const to of csList(d.vers)) {
    if (from !== to) edge('DEPENDS_ON', ID.cs(from), ID.cs(to), { quoi: d.quoi, nature: d.nature, all: /\btoutes\b/i.test(d.de + ' ' + d.vers) });
  }
}

// ---------------------------------------------------------------------------
// Niveau 3 et 4 : workflows, étapes, flux, décisions, boucles, zones, services, indicateurs
// ---------------------------------------------------------------------------
const matrixOf = {}; for (const m of CT.MATRIX) matrixOf[m.wf] = m;
for (const k of WF_KEYS) {
  const d = dumps[k], m = matrixOf[k] || {};
  node(ID.wf(k), 'Workflow', {
    key: k, label: MS.DOCS[k], title: d.title, subtitle: d.subtitle, capability: m.cs || '',
    acteurs: m.acteurs || '', produits: m.produits || '', donnees: m.donnees || '', controles: m.controles || '', note: m.note || '',
    nSteps: d.nSteps, nServices: d.nSen, nDecisions: d.nDec, nBranches: d.nBranches,
    maillon: AN.WF_MAILLON[k] || '', famille: AN.WF_FAMILLE[k] || '',
  });
  if (m.cs) edge('REALIZED_BY', ID.cs(m.cs), ID.wf(k), { primary: true });
  for (const c of csRefs(m.contrib)) edge('CONTRIBUTES_TO', ID.wf(k), ID.cs(c));
  if (AN.WF_MAILLON[k]) edge('ON_MAILLON', ID.wf(k), ID.maillon(AN.WF_MAILLON[k]));
  if (AN.WF_FAMILLE[k]) edge('IN_FAMILY', ID.wf(k), ID.fam(AN.WF_FAMILLE[k]));

  // zones → phases ; chaque étape reçoit la zone dont l'ancre la précède
  const zoneIdx = {};
  d.zonesAt.forEach((z, i) => { node(ID.zone(k, i), 'Phase', { label: z.label, at: z.at, palette: z.palette, workflow: k, order: i + 1 }); zoneIdx[z.at] = ID.zone(k, i); edge('HAS_PHASE', ID.wf(k), ID.zone(k, i), { order: i + 1 }); });
  const decisions = new Set(d.decisions.map(x => x.step));
  const isGov = new Set(d.governance), isHuman = new Set(d.human);
  let current = '';
  d.steps.forEach((s, i) => {
    if (zoneIdx[s.num]) current = zoneIdx[s.num];
    node(ID.step(k, s.num), 'Step', {
      num: s.num, label: s.title, desc: s.desc, nature: s.nature, workflow: k, order: i + 1, zone: current,
      capability: PASS.capaciteEtape(k, s.num),
      decision: decisions.has(s.num), governance: isGov.has(s.num), human: isHuman.has(s.num),
    });
    edge('HAS_STEP', ID.wf(k), ID.step(k, s.num), { order: i + 1 });
  });
  for (const f of d.flow) edge('FLOWS_TO', ID.step(k, f.from), ID.step(k, f.to), { label: f.label, decision: decisions.has(f.from) });
  for (const l of d.loops) edge('LOOPS_TO', ID.step(k, l.from), ID.step(k, l.to), { label: l.label });
  for (const s of d.services) {
    node(ID.svc(k, s.ref), 'Service', { ref: s.ref, label: s.title, bullets: s.bullets, valeur: s.valeur, workflow: k, steps: s.steps });
    edge('HAS_SERVICE', ID.wf(k), ID.svc(k, s.ref));
    for (const st of s.steps) edge('SUPPORTS', ID.svc(k, s.ref), ID.step(k, st));
  }
  d.indicators.forEach((ind, i) => {
    // analytique_data.json est dérivé des mêmes dumps : un indicateur introuvable signale un export
    // analytique périmé (indicateur ajouté ou renommé depuis) — on le dit plutôt que de le rattacher à vide.
    const an = ANDATA.indicators.find(x => x.k === k && x.label === ind.label);
    if (!an) problems.push(`indicateur ${k} « ${ind.label} » absent de analytique_data.json — relancer « bash build.sh analytique »`);
    node(ID.ind(k, i), 'Indicator', { label: ind.label, at: ind.at, famille: ind.famille, sens: ind.sens, workflow: k, familleTB: (an || {}).familleTB || '', maillon: (an || {}).maillon || '' });
    edge('MEASURES', ID.ind(k, i), ID.wf(k), { at: ind.at });
    if (an && an.familleTB) edge('IN_FAMILY', ID.ind(k, i), ID.fam(an.familleTB));
    if (an && an.maillon) edge('ON_MAILLON', ID.ind(k, i), ID.maillon(an.maillon));
  });
}

// sous-capacités ↔ workflows (plages d'étapes) et services habilitants ↔ sous-capacités
const built = MS.build();
for (const cs of CT.L1) {
  for (const sub of CT.L2[cs.id]) {
    for (const seg of MS.parseWf(sub.wf)) {
      const steps = [...seg.steps];
      edge('REALIZED_BY', ID.sub(sub.id), ID.wf(seg.k), { spec: seg.spec, steps });
      for (const st of steps) edge('REALIZES', ID.step(seg.k, st), ID.sub(sub.id));
    }
    for (const sv of built.byCS[cs.id][sub.id]) edge('ENABLES', ID.svc(sv.k, sv.ref), ID.sub(sub.id));
  }
}

// ---------------------------------------------------------------------------
// Passages d'un logigramme à l'autre (passages_content.js) : chacun justifié par une citation du texte
// d'une étape. Un flux déclaré entre capacités compte les passages qui le réalisent ; un passage entre
// deux capacités que la carte ne relie pas est publié tel quel, marqué « hors des flux déclarés ».
// ---------------------------------------------------------------------------
for (const p of PASS.problems) problems.push(p);
for (const p of PASS.passages) {
  edge('PASSES_TO', ID.step(p.from.k, p.from.num), ID.step(p.to.k, p.to.num), {
    nature: p.nature, cite: p.cite, cote: p.cote, de: p.csDe, vers: p.csVers, hors: p.hors, order: p.n,
  });
}
for (const e of edges) {
  if (e.type !== 'DEPENDS_ON') continue;
  e.passages = PASS.passages.filter(p => p.csDe === e.from && p.csVers === e.to).length;
}
// le point du registre qui en rend compte ne doit pas dire autre chose que la table
const PT_PASSAGES = CT.POINTS.findIndex(pt => pt.titre.startsWith('Passages entre logigrammes'));
if (PT_PASSAGES < 0) { if (PASS.passages.some(x => x.hors)) problems.push("registre : le point « Passages entre logigrammes » est absent alors que la table des passages laisse des écarts"); }
else for (const p of PASS.passages.filter(x => x.hors)) {
  if (p.csDe !== 'CS03' && p.csVers !== 'CS03') problems.push(`point ${PT_PASSAGES + 1} : le passage ${p.de} vers ${p.vers} est hors des flux déclarés sans toucher CS03 ; le texte du point est à revoir`);
}

// ---------------------------------------------------------------------------
// Chaîne analytique : maillons, familles, tableaux de bord, indicateurs de bout en bout
// ---------------------------------------------------------------------------
for (const m of AN.MAILLONS) {
  node(ID.maillon(m.id), 'Maillon', { label: m.nom, question: m.q, cs: m.cs, sub: m.sub || '', order: AN.MAILLONS.indexOf(m) + 1, indicateurs: ANDATA.parMaillon[m.id] || 0 });
  for (const c of csRefs(m.cs)) edge('MAILLON_OF', ID.maillon(m.id), c);
  for (const c of csRefs(m.sub)) if (nodes.has(c)) edge('MAILLON_OF', ID.maillon(m.id), c, { detail: true });
}
for (const f of AN.FAMILLES) {
  node(ID.fam(f.id), 'DashboardFamily', { label: f.nom, orig: f.orig, roles: f.roles, pal: f.pal, maillons: f.maillons, produits: f.produits, manques: f.manques, indicateurs: ANDATA.parFamille[f.id] || 0, parNature: ANDATA.parFamilleNature[f.id] || {} });
  for (const m of maillonRefs(f.maillons)) edge('BUILT_ON', ID.fam(f.id), ID.maillon(m));
  for (const s of serviceRefs(f.produits, `famille ${f.id}`)) edge('GROUNDED_ON', ID.fam(f.id), s);
}
for (const d of AN.DASHBOARDS) {
  node(ID.dash(d.n), 'Dashboard', { label: d.nom, famille: d.fam, maillon: d.m, corpus: d.corpus, statut: d.statut, note: d.note, order: d.n });
  if (/^F\d$/.test(d.fam)) edge('IN_FAMILY', ID.dash(d.n), ID.fam(d.fam));
  for (const m of maillonRefs(d.m)) edge('ON_MAILLON', ID.dash(d.n), ID.maillon(m));
  for (const s of serviceRefs(d.corpus, `tableau de bord ${d.n}`)) edge('GROUNDED_ON', ID.dash(d.n), s);
}
for (const e of AN.BOUT_EN_BOUT) {
  node(ID.e2e(e.n), 'E2EIndicator', { label: e.nom, def: e.def, de: e.de, a: e.a, donnees: e.donnees, famille: e.famille, sens: e.sens === 'up' ? 'À augmenter' : 'À réduire', pourquoi: e.pourquoi, order: e.n });
  edge('SPANS', ID.e2e(e.n), ID.maillon(e.de), { role: 'de' });
  edge('SPANS', ID.e2e(e.n), ID.maillon(e.a), { role: 'à' });
  for (const s of serviceRefs(e.donnees, `indicateur de bout en bout ${e.n}`)) edge('GROUNDED_ON', ID.e2e(e.n), s);
}

// ---------------------------------------------------------------------------
// Modèle d'exploitation agentique : équipes, couches de plateforme (option de réalisation)
// ---------------------------------------------------------------------------
for (const t of AG.TEAMS) {
  node(ID.team(t.id), 'AgentTeam', { label: t.nom, orig: t.orig, cs: t.cs, pal: t.pal, perimetre: t.perimetre, agents: t.agents, ecart: t.ecart });
  for (const c of csRefs(t.cs)) edge('RESPONSIBLE_FOR', ID.team(t.id), c);
  for (const s of serviceRefs(t.agents + ' ' + t.perimetre, `équipe ${t.id}`)) edge('GROUNDED_ON', ID.team(t.id), s);
}
for (const l of AG.PLATFORM) {
  node(ID.layer(l.n), 'PlatformLayer', { label: l.couche, contenu: l.contenu, corpus: l.corpus, manque: l.manque, niveau: l.niveau, order: l.n });
  for (const s of serviceRefs(l.corpus, `couche ${l.n}`)) edge('GROUNDED_ON', ID.layer(l.n), s);
}

// ---------------------------------------------------------------------------
// Points d'architecture (registre unique) — même règle de rattachement que les fiches
// ---------------------------------------------------------------------------
CT.POINTS.forEach((pt, i) => {
  const n = i + 1, text = pt.titre + ' ' + pt.detail;
  node(ID.point(n), 'ArchitecturePoint', { label: pt.titre, kind: pt.kind, detail: pt.detail, origine: pt.origine || 'capacites', order: n });
  for (const cs of CT.L1) {
    if (text.includes(cs.id) || cs.workflows.some(w => new RegExp('\\b' + w + '\\b', 'i').test(text))) edge('CONCERNS', ID.point(n), cs.id);
  }
  for (const k of WF_KEYS) if (new RegExp('\\b' + k + '\\b', 'i').test(text)) edge('CONCERNS', ID.point(n), ID.wf(k));
  for (const s of serviceRefs(text, `point ${n}`)) edge('CONCERNS', ID.point(n), s);
});

// ---------------------------------------------------------------------------
// Fiches de décision : elles instruisent un point resté ouvert, elles ne le tranchent pas
// ---------------------------------------------------------------------------
const pointKind = {};
CT.POINTS.forEach((pt, i) => { pointKind[i + 1] = pt.kind; });
for (const d of DEC.DECISIONS) {
  const text = [d.titre, d.question, d.couvert, d.nonCouvert, d.eclairage, d.effets,
    ...d.options.map(o => o.titre + ' ' + o.consequences)].join(' ');
  node(ID.fd(d.n), 'DecisionSheet', {
    label: d.titre, question: d.question, couvert: d.couvert, nonCouvert: d.nonCouvert,
    competent: d.competent, options: d.options, eclairage: d.eclairage, effets: d.effets,
    point: d.point, cs: d.cs, order: d.n,
  });
  // une fiche qui instruirait un point déjà tranché n'a pas lieu d'être
  if (!pointKind[d.point]) problems.push(`fiche de décision ${d.n} : point ${d.point} inexistant`);
  else if (pointKind[d.point] === 'Décision prise') problems.push(`fiche de décision ${d.n} : le point ${d.point} est tranché (« ${pointKind[d.point]} ») — une fiche n'instruit qu'un point ouvert`);
  else edge('INSTRUCTS', ID.fd(d.n), ID.point(d.point));
  for (const cs of csRefs(d.cs + ' ' + text)) if (nodes.has(cs)) edge('CONCERNS', ID.fd(d.n), cs);
  for (const k of WF_KEYS) if (new RegExp('\\b' + k + '\\b', 'i').test(text)) edge('CONCERNS', ID.fd(d.n), ID.wf(k));
  for (const s of serviceRefs(text, `fiche de décision ${d.n}`)) edge('CONCERNS', ID.fd(d.n), s);
}

// ---------------------------------------------------------------------------
// Phase 0 (dossier de projet) : composantes, livrables, jalons — rattachés au cadre d'architecture.
// Une proposition, pas la trajectoire : RoadmapItem reste vide. Le budget n'est pas repris.
// ---------------------------------------------------------------------------
const PH = PJ.PROGRAMME;
node(ID.ph0('programme'), 'Programme', {
  label: PH.titre, sousTitre: PH.sousTitre, duree: PH.duree, raison: PH.raison, raisons: PH.raisons,
  resultats: PH.resultats.map(r => ({ ...r, livrables: r.livrables.map(ID.ph0) })), sortie: PH.sortie,
});
PJ.LIVRABLES.forEach((d, i) => node(ID.ph0(d.id), 'Deliverable', { label: d.titre, contenu: d.contenu, order: i + 1 }));
for (const r of PH.resultats) for (const d of r.livrables) if (!nodes.has(ID.ph0(d))) problems.push(`Phase 0, résultat « ${r.titre} » : livrable inconnu ${d}`);
const monthOk = (m) => Number.isInteger(m) && m >= 1 && m <= PH.duree;
// le détail du dossier : des sections bien formées, rattachées à une composante ou un jalon qui existe
const DOSSIER = PJ.DOSSIER || {};
const dossierOf = (id) => {
  const d = DOSSIER[id] || [];
  d.forEach((s, i) => {
    if (!s.titre || !Array.isArray(s.items) || !s.items.length) problems.push(`Phase 0, ${id} : section ${i + 1} du dossier mal formée`);
    for (const it of s.items || []) if (!it.titre || (!it.texte && !(it.liste || []).length)) problems.push(`Phase 0, ${id}, « ${s.titre} » : élément vide`);
  });
  return d;
};
const connus = new Set([...PJ.COMPOSANTES.map(c => c.id), ...PJ.JALONS.map(g => g.id)]);
for (const k of Object.keys(DOSSIER)) if (!connus.has(k)) problems.push(`Phase 0 : dossier rattaché à ${k}, qui n'est ni une composante ni un jalon`);
const finOf = {};
PJ.COMPOSANTES.forEach((c, i) => {
  const id = ID.ph0(c.id);
  if (!monthOk(c.debut) || !monthOk(c.fin) || c.debut > c.fin) problems.push(`Phase 0, ${c.id} : calendrier invalide M${c.debut}–M${c.fin}`);
  node(id, 'Workstream', { label: c.titre, objectif: c.objectif, activites: c.activites, livrables: c.livrables, debut: c.debut, fin: c.fin, order: i + 1, dossier: dossierOf(c.id) });
  edge('HAS_WORKSTREAM', ID.ph0('programme'), id, { order: i + 1 });
  // les références passent par la vérification d'intégrité générale : une cible inconnue fait échouer l'export
  for (const d of c.produit) { edge('PRODUCES', id, ID.ph0(d)); finOf[d] = Math.max(finOf[d] || 0, c.fin); }
  for (const p of c.points) edge('ADDRESSES', id, ID.point(p));
  for (const k of c.workflows) edge('EXERCISES', id, ID.wf(k));
  for (const s of c.sous) edge('EXERCISES', id, ID.sub(s));
  for (const n of c.e2e) edge('BASELINES', id, ID.e2e(n));
  finOf[c.id] = c.fin;
});
const required = {};
PJ.JALONS.forEach((g, i) => {
  const id = ID.ph0(g.id);
  // le mois d'un jalon n'est pas écrit : c'est la fin de la dernière composante qui produit ce qu'il exige
  const mois = Math.max(...g.exige.map(x => finOf[x] || 0));
  if (!mois) problems.push(`Phase 0, ${g.id} : rien de ce qu'il exige n'est produit par une composante`);
  node(id, 'Gate', { label: g.titre, condition: g.condition, mois, order: i + 1, dossier: dossierOf(g.id) });
  edge('HAS_GATE', ID.ph0('programme'), id, { order: i + 1 });
  for (const x of g.exige) { edge('REQUIRES', id, ID.ph0(x)); required[x] = (required[x] || 0) + 1; }
});
for (const d of PJ.LIVRABLES) {
  if (!finOf[d.id]) problems.push(`Phase 0 : le livrable ${d.id} n'est produit par aucune composante`);
  if (required[d.id] !== 1) problems.push(`Phase 0 : le livrable ${d.id} est exigé par ${required[d.id] || 0} jalon(s) — un seul attendu`);
}
// ce dépôt est générique et le budget n'est pas dans le graphe : aucun montant, aucun lieu dans la Phase 0
const PH0_INTERDITS = /FCFA|\b\d+(?:[,.]\d+)?\s*(?:Md|M)\b|€|Brazzaville|Pointe-Noire|Dolisie|Owando|Kinkala|Loudima|congolais|Congo/;
for (const n of nodes.values()) {
  if (!['Programme', 'Workstream', 'Deliverable', 'Gate'].includes(n.type)) continue;
  const m = JSON.stringify(n).match(PH0_INTERDITS);
  if (m) problems.push(`Phase 0, ${n.id} : « ${m[0]} » — ni montant ni lieu dans le graphe`);
}
if (JSON.stringify(PJ.CONSTAT).match(PH0_INTERDITS)) problems.push('constat : montant ou lieu');

// les décomptes écrits dans la synthèse de l'étape 1 sont ceux du graphe
for (const [k, t] of [['logigrammes', 'Workflow'], ['etapes', 'Step'], ['services', 'Service'], ['indicateurs', 'Indicator']]) {
  const n = [...nodes.values()].filter(x => x.type === t).length;
  if (CT.COMPTES[k] !== n) problems.push(`synthèse : ${CT.COMPTES[k]} ${k} écrits, ${n} dans le graphe (content.js, COMPTES)`);
}

// aucun point ouvert du registre n'est laissé de côté par la Phase 0
const addressed = new Set(edges.filter(e => e.type === 'ADDRESSES').map(e => e.to));
CT.POINTS.forEach((pt, i) => {
  if (pt.kind !== 'Décision prise' && !addressed.has(ID.point(i + 1))) problems.push(`Phase 0 : le point ${i + 1} (« ${pt.kind} ») n'est traité par aucune composante`);
});

// ---------------------------------------------------------------------------
// Intégrité : toute arête pointe vers deux nœuds existants ; aucune référence non résolue
// ---------------------------------------------------------------------------
for (const e of edges) {
  if (!nodes.has(e.from)) problems.push(`arête ${e.type} : source inconnue ${e.from}`);
  if (!nodes.has(e.to)) problems.push(`arête ${e.type} : cible inconnue ${e.to}`);
}
const count = (arr, key) => arr.reduce((a, x) => { a[x[key]] = (a[x[key]] || 0) + 1; return a; }, {});
// date du corpus : celle de la dernière entrée du journal des révisions, lue et non écrite (elle était restée
// au 26 septembre 2026 pendant trois semaines de révisions)
const JOURNAL = fs.readFileSync(path.join(__dirname, '../archi/sentinel-capability-revisions.md'), 'utf8');
const DATE_CORPUS = (JOURNAL.match(/^## (\d{1,2}(?:er)? [a-zéû]+ \d{4})/m) || [])[1];
if (!DATE_CORPUS) problems.push('journal des révisions : aucune entrée datée, la date du corpus ne peut pas être lue');
const graph = {
  meta: {
    name: 'SENTINEL DEFENSE — Blueprint Graph Model', version: '1.0', corpus: DATE_CORPUS,
    generator: 'corpus/graph/build_graph.js', schema: 'corpus/graph/schema.md',
    nodeTypes: count([...nodes.values()], 'type'), edgeTypes: count(edges, 'type'),
    nodes: nodes.size, edges: edges.length,
    emptyTypes: ['OrganizationUnit', 'DataAsset', 'LogicalService', 'Technology', 'RoadmapItem'],
    // les quatre couches que le ministère construira, et les types qu'elles rempliront (section 6 de la note)
    emptyLayers: RES.couchesMinistere,
    // réserves qu'une valeur emporte avec elle : à lire en même temps qu'elle (voir schema.md)
    notes: RES.notes,
    // le constat du dossier de projet : il ouvre le propos, il ne se rattache à rien
    constat: PJ.CONSTAT,
  },
  nodes: [...nodes.values()],
  edges,
};
if (problems.length) {
  console.error(`✗ ${problems.length} problème(s) :`);
  for (const p of problems.slice(0, 50)) console.error('  - ' + p);
  process.exit(1);
}
console.log(`${nodes.size} nœuds · ${edges.length} arêtes`);
console.log('  nœuds :', Object.entries(graph.meta.nodeTypes).map(([k, v]) => `${k} ${v}`).join(' · '));
console.log('  arêtes :', Object.entries(graph.meta.edgeTypes).map(([k, v]) => `${k} ${v}`).join(' · '));
if (!CHECK_ONLY) {
  fs.writeFileSync(OUT, JSON.stringify(graph, null, 1), 'utf8');
  console.log('→ ' + path.relative(process.cwd(), OUT) + ` (${Math.round(fs.statSync(OUT).size / 1024)} Ko)`);
}
