#!/usr/bin/env node
/**
 * Vocabulaire des documents : « logigramme », et non « workflow ».
 *
 * Au Congo, le terme d'usage pour un processus décrit pas à pas est « logigramme » ; « workflow » n'y est
 * pas courant. Ce script remplace le mot dans le TEXTE des sources (contenus, titres des documents,
 * gabarits des générateurs), jamais dans le code : l'identifiant technique reste `workflow` — type de
 * nœud `Workflow`, clés `orientation`, `collecte`…, propriétés `workflows`, `wf:` —, car c'est le
 * modèle de données, pas le document.
 *
 *   node archi/vocabulaire_logigramme.js          → liste ce qui serait remplacé et ce qui est écarté
 *   node archi/vocabulaire_logigramme.js --write  → applique
 *
 * Écarté : accès de propriété (`.workflow`), clé d'objet (`workflow:` collé, ou clé JSON), identifiant
 * composé (`workflowsOf`, `_Workflow_`). Aucune de ces sources ne compare un type de nœud : un littéral
 * `'Workflow'` y est un intitulé de tableau ou de carte, donc du texte.
 * Les deux mots sont masculins et commencent par une consonne : le/un/ce/du restent justes.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write');

const FILES = [
  ...fs.readdirSync(path.join(ROOT, 'docx')).filter(f => f.endsWith('.config.json') || f.endsWith('.mmd')).map(f => path.join('docx', f)),
  'docx/mermaid2docx.js',
  'archi/content.js', 'archi/fiches_content.js', 'archi/decisions_content.js', 'archi/note_content.js', 'archi/projet_content.js',
  'archi/flows/flows_design.js', 'archi/flows/build_capa_flows.js',
  'archi/build_archi_docx.js', 'archi/build_fiches_docx.js', 'archi/build_decisions_docx.js', 'archi/build_note_docx.js',
  'archi/build_map_svg.py', 'archi/build_deps_svg.py',
  'archi/agentique/agentique_content.js', 'archi/agentique/build_agentique_docx.js', 'archi/agentique/build_agentique_svg.py',
  'archi/analytique/analytique_content.js', 'archi/analytique/build_analytique_docx.js', 'archi/analytique/build_analytique_svg.py',
  'reserves.js',
].filter(f => fs.existsSync(path.join(ROOT, f)));

const MOT = { workflow: 'logigramme', workflows: 'logigrammes', Workflow: 'Logigramme', Workflows: 'Logigrammes', WORKFLOW: 'LOGIGRAMME', WORKFLOWS: 'LOGIGRAMMES' };
const RE = /\b(workflows?|Workflows?|WORKFLOWS?)\b/g;

let total = 0;
const ecartes = [];
for (const rel of FILES) {
  const file = path.join(ROOT, rel);
  const src = fs.readFileSync(file, 'utf8');
  let n = 0;
  const out = src.replace(RE, (m, _w, off) => {
    const avant = src[off - 1] || '', apres = src[off + m.length] || '';
    const ctx = src.slice(Math.max(0, off - 30), off + m.length + 20).replace(/\s+/g, ' ');
    const code =
      avant === '.' ||                                             // n.workflow, cs.workflows
      (apres === ':' && /[\s{,(]/.test(avant)) ||                 // { workflows: [...] }
      ((avant === '"' || avant === "'") && apres === avant && src[off + m.length + 1] === ':') || // clé JSON « "workflow": »
      avant === '_' || apres === '_' || /[A-Za-z0-9$]/.test(avant); // identifiants composés
    if (code) { ecartes.push(`${rel} : « ${ctx} »`); return m; }
    n++;
    return MOT[m];
  });
  if (n) console.log(`${String(n).padStart(4)}  ${rel}`);
  total += n;
  if (WRITE && out !== src) fs.writeFileSync(file, out, 'utf8');
}
console.log(`${total} remplacement(s)${WRITE ? ' appliqués' : ' (simulation — --write pour appliquer)'}`);
console.log(`${ecartes.length} occurrence(s) écartée(s), car du code :`);
for (const e of ecartes) console.log('  - ' + e);
