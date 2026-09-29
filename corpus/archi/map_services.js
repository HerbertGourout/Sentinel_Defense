'use strict';
/**
 * Rattache les services habilitants (niveau 4, exportés par `mermaid2docx.js --dump`)
 * aux sous-capacités (niveau 2) à partir des plages d'étapes déclarées dans content.js.
 *
 * Retourne { byCS: { CS01: { 'CS01.1': [service…] } }, unattached: { collecte: [service…] } }
 */
const fs = require('fs');
const path = require('path');
const CT = require('./content.js');

const DUMP = process.env.SENTINEL_DUMP || path.resolve(__dirname, '../dump');
const DOCS = {
  orientation: 'Orientation et plan de recherche', collecte: 'Collecte et transmission', qualification: 'Qualification',
  structuration: 'Structuration', validation: 'Validation et officialisation', memoire: 'Mémoire nationale',
  recherche: 'Recherche et compréhension de situation', detection: 'Détection précoce', alertes: 'Gestion des alertes',
  geospatial: 'Analyse géospatiale', production: 'Production des produits d\'intelligence', brq: 'BRQ',
  decision: 'Aide à la décision', execution: 'Exécution et suivi des décisions', logistique: 'Gestion logistique',
  retex: 'Retour d\'expérience', diffusion: 'Diffusion contrôlée', acces: 'Contrôle d\'accès', audit: 'Audit et traçabilité',
  incident: 'Incident de sécurité', offline: 'Mode déconnecté', ia: 'Assistance IA',
  continuite: 'Continuité et reprise de la plateforme',
  homologation: 'Homologation et cycle de vie des agents',
  habilitations: 'Cycle de vie des habilitations',
};

const dumps = {};
for (const k of Object.keys(DOCS)) dumps[k] = JSON.parse(fs.readFileSync(path.join(DUMP, k + '.json'), 'utf8'));

/** "étapes 6, 8A, 10 et 11" | "étapes 1 à 8A" | "étape 4" → liste de numéros d'étape du workflow k */
function expand(k, spec) {
  const order = dumps[k].steps.map(s => s.num);
  const out = new Set();
  const body = spec.replace(/^étapes?\s*/i, '').replace(/\(.*?\)/g, '').replace(/\s+—.*$/, '').trim();
  for (const part of body.split(/\s*(?:,|\bet\b)\s*/)) {
    const m = part.match(/^(\S+)\s+à\s+(\S+)$/);
    if (m) {
      const a = order.indexOf(m[1]), b = order.indexOf(m[2]);
      if (a < 0 || b < 0) throw new Error(`${k} : borne inconnue dans « ${part} »`);
      for (let i = a; i <= b; i++) out.add(order[i]);
    } else if (part) {
      if (!order.includes(part)) throw new Error(`${k} : étape inconnue « ${part} »`);
      out.add(part);
    }
  }
  return out;
}

/** "collecte — étapes 7 à 9 ; offline — étapes 1 à 12" → [{k, steps:Set}] */
function parseWf(wf) {
  const res = [];
  for (const seg of wf.split(';')) {
    const m = seg.trim().match(/^([a-z]+)\s+(?:—|:)\s+(étapes?.*)$/i);
    // spec : le libellé lisible de la plage, débarrassé des parenthèses et des réserves (« — À confirmer… »)
    if (m && dumps[m[1]]) res.push({ k: m[1], steps: expand(m[1], m[2]), spec: m[2].replace(/\(.*?\)/g, '').replace(/\s+—.*$/, '').trim() });
  }
  return res;
}

function build() {
  const byCS = {}, used = {};
  for (const k of Object.keys(DOCS)) used[k] = new Set();
  for (const cs of CT.L1) {
    byCS[cs.id] = {};
    for (const sub of CT.L2[cs.id]) {
      const list = [];
      for (const { k, steps } of parseWf(sub.wf)) {
        for (const sv of dumps[k].services) {
          if (sv.steps.some(st => steps.has(st))) {
            list.push({ k, doc: DOCS[k], ...sv });
            used[k].add(sv.ref);
          }
        }
      }
      byCS[cs.id][sub.id] = list;
    }
  }
  const unattached = {};
  for (const k of Object.keys(DOCS)) {
    const u = dumps[k].services.filter(sv => !used[k].has(sv.ref));
    if (u.length) unattached[k] = u;
  }
  return { byCS, unattached, dumps, DOCS };
}

module.exports = { build, DOCS, parseWf, expand };

if (require.main === module) {
  const { byCS, unattached } = build();
  let total = 0, multi = 0;
  const seen = {};
  for (const cs of Object.keys(byCS)) for (const sub of Object.keys(byCS[cs])) for (const sv of byCS[cs][sub]) {
    const key = sv.k + ':' + sv.ref; seen[key] = (seen[key] || 0) + 1; total++;
  }
  multi = Object.values(seen).filter(n => n > 1).length;
  console.log(`${Object.keys(seen).length} services rattachés (${total} rattachements, ${multi} services sur plusieurs sous-capacités)`);
  for (const k of Object.keys(unattached)) console.log(`  non rattachés — ${k} : ` + unattached[k].map(s => `${s.ref} (ét. ${s.steps.join('/')}) ${s.title}`).join(' · '));
}
