#!/usr/bin/env node
'use strict';
/**
 * build_capa_flows.js — Un document de flux (A3 portrait, deux colonnes) par capacité souveraine.
 *
 * Pour chaque capacité CS01…CS10 :
 *   1. assemble un flowchart Mermaid (CSxx.mmd) et sa configuration (CSxx.config.json) à partir de
 *      content.js (niveaux 1 et 2), map_services.js (rattachement niveau 2 → niveau 4), des exports
 *      --dump des 25 logigrammes (étapes, contrôles, décisions, boucles, indicateurs) et de flows_design.js
 *      (ordre de lecture, phases, décisions de parcours, nœuds d'entrée et d'effet) ;
 *      Les passages d'un logigramme à l'autre (passages_content.js) s'ajoutent à chaque carte de
 *      réalisation, et l'entrée et l'effet disent à quelles étapes la capacité reçoit et transmet ;
 *   2. appelle mermaid2docx.js — le générateur des 25 logigrammes — avec un vocabulaire adapté
 *      (« Sous-capacité », « Logigramme W01 », « Réalise → », « Contrôles ») pour produire le Word.
 *
 * Colonne de gauche : la chaîne de la capacité — entrée, sous-capacités (niveau 2), décisions de
 * parcours, effet souverain produit. Colonne de droite : pour chaque sous-capacité, le ou les segments
 * de logigramme (niveau 3) qui la réalisent, avec jusqu'à six services habilitants (niveau 4) cités par
 * leur référence Cnn telle qu'imprimée dans le document de logigramme, et les contrôles de ces étapes.
 *
 * Usage : node build_capa_flows.js [CS01 CS02 …]   (sans argument : les dix)
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const CT = require('../content.js');
const { DOCS, parseWf, build } = require('../map_services.js');
const DESIGN = require('./flows_design.js');
const { resoudre } = require('../passages_content.js');

const GEN = path.resolve(__dirname, '../../docx/mermaid2docx.js');
const OUT = __dirname;
const { dumps } = build();
const PASS = resoudre(dumps);
if (PASS.problems.length) throw new Error('passages_content.js :\n  ' + PASS.problems.join('\n  '));
const etapeDe = (r) => `${DOCS[r.k]}, ét. ${r.num}`;
const MAX_SERVICES = 6;

const CFG_BASE = {
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  sentinelLabel: 'SENTINEL DEFENSE',
  leftColumnTitle: 'SOUS-CAPACITÉS (NIVEAU 2)',
  rightColumnTitle: 'MISE EN ŒUVRE SENTINEL DEFENSE : LOGIGRAMMES (NIVEAU 3) ET SERVICES (NIVEAU 4)',
  titleLine: 240, titleLineRule: 'auto', keepBands: true, linkLine: false,
  stepWord: 'Sous-capacité', decisionWord: 'Décision', linkVerb: 'Réalise',
  cardLabel: 'Logigramme', cardRefPrefix: 'L', valueLabel: 'Contrôles',
  stepNumPattern: '^(CS\\d\\d\\.\\d|D\\d[a-z]?)\\.?\\s+(.*)$',
  guide: {
    read: 'se lit de haut en bas, sous-capacité après sous-capacité',
    link: 'le logigramme et les services SENTINEL qui la réalisent',
    decision: 'décision de parcours',
    num: 'identifiant de sous-capacité',
  },
  mergeBandText: 'Le flux se poursuit à ',
  legendNote: "CS01.1, CS01.2… : identifiants de niveau 2 de la Capability Architecture · D1, D1a… : décisions de parcours de ce document · L01, L02… : segments de logigramme, dans l'ordre de lecture · C01, C02… : références du document de logigramme cité.",
  indicatorsNote: "Indicateurs structurants hérités des logigrammes réalisateurs : l'ensemble figure dans la fiche de capacité. Les cibles relèvent de la doctrine de l'institution.",
};
const TYPE_LABEL = { 'Cœur de mission': 'Capacité de cœur de mission', 'Habilitante': 'Capacité habilitante', 'Transverse': 'Capacité transverse' };
const LEGEND = {
  business: ['legendBusiness', 'Sous-capacité (niveau 2)'],
  sentinel: ['legendSentinel', 'Logigramme et services SENTINEL DEFENSE qui la réalisent'],
  human: ['legendHuman', 'Sous-capacité sous contrôle ou autorité humaine'],
  decision: ['legendDecision', 'Décision de parcours'],
  governance: ['legendGovernance', 'Sous-capacité de gouvernance ou de sécurité'],
  link: ['legendLink', 'Réalisation, boucle ou retour'],
  effect: ['legendEffect', "Entrée de la capacité ou effet souverain produit"],
};

// ----------------------------------------------------------------------------- utilitaires
const mid = (id) => id.replace(/[^A-Za-z0-9]/g, '_');
const esc = (s) => {
  if (/["&]/.test(s)) throw new Error('caractère interdit (" ou &) dans un libellé : ' + s);
  return s.replace(/\s+/g, ' ').trim();
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const capList = (s) => s.replace(/\btoutes\b/g, 'toutes les capacités');
const fmtSteps = (arr) => arr.length > 1 ? 'ét. ' + arr.join(', ') : 'ét. ' + arr[0];

/** Contrôles portés par les étapes d'un segment de logigramme, tels que le dump les déclare. */
function controls(k, steps) {
  const d = dumps[k], parts = [];
  const hum = d.human.filter(s => steps.has(s)), gov = d.governance.filter(s => steps.has(s));
  const dec = d.decisions.filter(x => steps.has(x.step)).map(x => x.step);
  const loops = d.loops.filter(l => steps.has(l.from)).map(l => `${l.from} vers ${l.to}`);
  if (hum.length) parts.push('Contrôle humain : ' + fmtSteps(hum));
  if (gov.length) parts.push('Gouvernance ou sécurité : ' + fmtSteps(gov));
  if (dec.length) parts.push((dec.length > 1 ? 'Décisions : ' : 'Décision : ') + fmtSteps(dec));
  if (loops.length) parts.push((loops.length > 1 ? 'Boucles : ' : 'Boucle : ') + loops.join(', '));
  return parts.join('  ·  ');   // vide : aucun contrôle propre à ces étapes — la carte ne porte alors pas de bloc Contrôles
}

/**
 * Passages qui touchent les étapes d'un segment : ce que le segment transmet à un autre logigramme, et
 * ce qu'il en reçoit. Chaque passage est justifié par le texte d'une étape (passages_content.js).
 */
function passages(k, steps) {
  const sortants = PASS.passages.filter(p => p.from.k === k && steps.has(p.from.num))
    .map(p => `ét. ${p.from.num} : ${p.nature === 'appui' ? "sert d'appui à" : 'passe à'} ${etapeDe(p.to)}`);
  const entrants = PASS.passages.filter(p => p.to.k === k && steps.has(p.to.num))
    .map(p => `ét. ${p.to.num} : ${p.nature === 'appui' ? "s'appuie sur" : 'reçoit de'} ${etapeDe(p.from)}`);
  return [...entrants, ...sortants];
}

/** Carte SENTINEL d'un segment (k, plage d'étapes) réalisant une sous-capacité. */
function card(k, seg) {
  const svcs = dumps[k].services.filter(sv => sv.steps.some(st => seg.steps.has(st)));
  let bullets = svcs.map(sv => `${sv.ref} · ${sv.title}`);
  if (bullets.length > MAX_SERVICES) {
    const rest = bullets.length - (MAX_SERVICES - 1);
    bullets = bullets.slice(0, MAX_SERVICES - 1).concat([`+ ${rest} autres services : voir le logigramme`]);
  }
  if (!bullets.length) bullets = ['Aucun service habilitant rattaché à ces étapes'];
  const title = `${DOCS[k]} · ${seg.spec}`;
  return { title, bullets, ctrl: controls(k, seg.steps), nSvc: svcs.length,
    raw: ['SENTINEL DEFENSE', `<b>${esc(title)}</b>`, ...bullets.map(b => '• ' + esc(b)),
      ...(controls(k, seg.steps) ? ['<b>Contrôles</b>', esc(controls(k, seg.steps))] : []),
      ...(passages(k, seg.steps).length ? ['<b>Passages</b>', ...passages(k, seg.steps).map(esc)] : [])].join('<br/>') };
}

// ----------------------------------------------------------------------------- une capacité
function buildOne(cs) {
  const D = DESIGN[cs.id];
  if (!D) throw new Error('flows_design.js : aucun dessin pour ' + cs.id);
  const subs = Object.fromEntries(CT.L2[cs.id].map(s => [s.id, s]));
  for (const id of D.ordre) if (!subs[id]) throw new Error(`${cs.id} : sous-capacité inconnue ${id}`);
  if (D.ordre.length !== CT.L2[cs.id].length) throw new Error(`${cs.id} : l'ordre de lecture ne couvre pas toutes les sous-capacités`);

  const decl = [], flow = [], enrich = [], cls = { effect: ['E', 'EFF'], business: [], human: [], governance: [], decision: [], sentinel: [] };
  const node = (id, raw, c) => { decl.push(`${id}["${raw}"]`); if (c) cls[c].push(id); };

  // dépendances (content.js) — amont dans le nœud d'entrée, aval dans le nœud d'effet
  const amont = CT.DEPS.filter(d => d.vers.includes(cs.id) && d.nature !== 'transverse');
  // l'apport générique de toutes les capacités à CS10 est porté par la bande transverse de fin, pas par le nœud d'effet
  const aval = CT.DEPS.filter(d => d.de.includes(cs.id));
  // passages qui franchissent la frontière de la capacité, et flux déclarés qu'aucun passage n'établit
  const recus = PASS.passages.filter(p => p.csVers === cs.id && p.csDe !== cs.id);
  const transmis = PASS.passages.filter(p => p.csDe === cs.id && p.csVers !== cs.id);
  const sansPassage = (de, vers) => !PASS.passages.some(p => p.csDe === de && p.csVers === vers);
  const nus = (lignes, sens) => lignes.filter(d => !/toutes/.test(d.de + d.vers)).flatMap(d => {
    const autres = (sens === 'amont' ? d.de : d.vers).match(/\bCS\d\d\b/g) || [];
    return autres.filter(o => sens === 'amont' ? sansPassage(o, cs.id) : sansPassage(cs.id, o));
  });
  const phrase = (titre, liste) => liste.length ? `${titre} : ${liste.join(' ; ')}.` : '';
  const entreeDesc = [D.entree.desc, ...amont.map(d => `Reçoit de ${capList(d.de)} - ${d.quoi}.`),
    phrase('Passages établis dans les logigrammes', recus.map(p => `${etapeDe(p.from)}, vers ${etapeDe(p.to)}${p.hors ? ' (hors des flux déclarés)' : ''}`)),
    phrase('Flux déclarés sans passage établi', [...new Set(nus(amont, 'amont'))].map(o => `depuis ${o}`))].filter(Boolean).join(' ');
  const effetDesc = [cs.effets.join(' · ') + '.', ...aval.map(d => `Fournit à ${capList(d.vers)} - ${d.quoi}.`),
    phrase('Passages établis dans les logigrammes', transmis.map(p => `${etapeDe(p.from)}, vers ${etapeDe(p.to)}${p.hors ? ' (hors des flux déclarés)' : ''}`)),
    phrase('Flux déclarés sans passage établi', [...new Set(nus(aval, 'aval'))].map(o => `vers ${o}`))].filter(Boolean).join(' ');
  node('E', `${esc(D.entree.titre)}<br/><small>${esc(entreeDesc)}</small>`);
  node('EFF', `${esc(D.effet.titre)}<br/><small>${esc(effetDesc)}</small>`);

  // chaîne des sous-capacités, décisions de parcours et cartes de réalisation
  let prev = 'E', nDec = 0, nSeg = 0, nSvc = 0;
  const wfUsed = new Set(), zones = [];
  D.ordre.forEach((sid, i) => {
    const sub = subs[sid], n = 'S_' + mid(sid);
    node(n, `${sid}. ${esc(sub.nom)}<br/><small>${esc(sub.desc)}</small>`, (D.classes || {})[sid] || 'business');
    if (prev) flow.push(`${prev} --> ${n}`);
    for (const z of D.zones.filter(z => z.at === sid)) zones.push({ at: n, label: z.label, palette: z.palette || 'business' });
    for (const seg of parseWf(sub.wf)) {
      const w = `W_${mid(sid)}_${seg.k}`, c = card(seg.k, seg);
      node(w, c.raw, 'sentinel'); enrich.push(`${n} -.-> ${w}`);
      wfUsed.add(seg.k); nSeg++; nSvc += c.nSvc;
    }
    const next = i + 1 < D.ordre.length ? 'S_' + mid(D.ordre[i + 1]) : 'EFF';
    const dec = (D.decisions || []).find(d => d.after === sid);
    if (dec) {
      const dn = 'D' + (++nDec);
      decl.push(`${dn}{"${dn}. ${esc(dec.question)}"}`); cls.decision.push(dn);
      flow.push(`${n} --> ${dn}`);
      dec.branches.forEach((b, j) => {
        const bn = dn + String.fromCharCode(97 + j);
        node(bn, `${bn}. ${esc(b.titre)}`, b.cls || 'business');
        flow.push(`${dn} -->|${esc(b.label)}| ${bn}`);
        if (b.next) flow.push(`${bn} --> ${next}`);
        if (b.loop) enrich.push(`${bn} -.->|${esc(b.loop.label)}| S_${mid(b.loop.to)}`);
      });
      prev = null;
    } else prev = n;
  });
  if (prev) flow.push(`${prev} --> EFF`);
  for (const l of D.loops || []) enrich.push(`S_${mid(l.from)} -.->|${esc(l.label)}| S_${mid(l.to)}`);

  // légende : seuls les types réellement employés
  const used = ['business', 'sentinel', 'human', 'decision', 'governance', 'link', 'effect'].filter(k => k === 'link' || k === 'effect' || cls[k].length);
  const legend = ['subgraph LEGEND', ...used.map((k, i) => `LG${i + 1}["${LEGEND[k][1]}"]`), 'end', ...used.map((k, i) => `class LG${i + 1} ${LEGEND[k][0]};`)];

  const mmd = ['flowchart TB', '', ...decl, '', ...flow, '', ...enrich, '',
    ...Object.keys(cls).filter(k => cls[k].length).map(k => `class ${cls[k].join(',')} ${k};`), '', ...legend, ''].join('\n');

  // indicateurs structurants : 4 à 6, choisis parmi ceux des logigrammes réalisateurs
  const indicators = D.indicateurs.map(([k, label]) => {
    const i = dumps[k].indicators.find(x => x.label === label);
    if (!i) throw new Error(`${cs.id} : indicateur introuvable dans ${k}« ${label} »`);
    return { label: i.label, at: `${DOCS[k]} · ${i.at}`, sens: i.sens === 'À augmenter' ? 'up' : 'down', famille: i.famille };
  });
  if (indicators.length < 4 || indicators.length > 6) throw new Error(`${cs.id} : ${indicators.length} indicateurs (4 à 6 attendus)`);

  const nSubs = D.ordre.length;
  const cfg = { ...CFG_BASE,
    title: `Capacité ${cs.id} - ${cs.nom}`,
    subtitle: `${TYPE_LABEL[cs.type]} · ${cs.objectif} · Bénéficiaires : ${cs.beneficiaires}`,
    guide: { ...CFG_BASE.guide, numSample: D.ordre[0] },
    statsLine: `${nSubs} sous-capacités · ${wfUsed.size} logigramme${wfUsed.size > 1 ? 's' : ''} réalisateur${wfUsed.size > 1 ? 's' : ''} · ${nSeg} segment${nSeg > 1 ? 's' : ''} · ${nSvc} services habilitants · ${nDec} décision${nDec > 1 ? 's' : ''} de parcours`,
    zones, indicators, endBandText: D.endBand,
  };

  const base = path.join(OUT, cs.id);
  fs.writeFileSync(base + '.mmd', mmd, 'utf8');
  fs.writeFileSync(base + '.config.json', JSON.stringify(cfg, null, 2), 'utf8');
  const docx = path.join(OUT, `SENTINEL_DEFENSE_Capacite_${cs.id}_${D.slug}.docx`);
  const out = execFileSync('node', [GEN, base + '.mmd', docx, base + '.config.json', '--dump', base + '.json'], { encoding: 'utf8' });
  process.stdout.write(`${cs.id}  ${out.trim()}\n`);
  return { docx, nSubs, nWf: wfUsed.size, nSeg, nSvc, nDec };
}

// ----------------------------------------------------------------------------- main
const wanted = process.argv.slice(2);
const list = CT.L1.filter(cs => !wanted.length || wanted.includes(cs.id));
const results = list.map(buildOne);
const tot = results.reduce((a, r) => ({ nSubs: a.nSubs + r.nSubs, nSeg: a.nSeg + r.nSeg, nSvc: a.nSvc + r.nSvc, nDec: a.nDec + r.nDec }), { nSubs: 0, nSeg: 0, nSvc: 0, nDec: 0 });
console.log(`- ${results.length} document(s) : ${tot.nSubs} sous-capacités, ${tot.nSeg} segments de logigramme, ${tot.nSvc} rattachements de services, ${tot.nDec} décisions de parcours`);
