'use strict';
/**
 * Répartition mécanique des indicateurs de pilotage des 22 workflows par famille de tableaux de bord
 * et par maillon de la chaîne de mesure. Écrit analytique_data.json (consommé par le schéma et le document).
 */
const fs = require('fs');
const path = require('path');
const CT = require('../content.js');
const { DOCS } = require('../map_services.js');
const { FAMILLES, MAILLONS, WF_FAMILLE, WF_MAILLON } = require('./analytique_content.js');

const dumps = {};
for (const k of Object.keys(DOCS)) dumps[k] = JSON.parse(fs.readFileSync(path.join(process.env.SENTINEL_DUMP || path.resolve(__dirname, '../../dump'), k + '.json'), 'utf8'));
const csOf = {}; for (const cs of CT.L1) for (const k of cs.workflows) csOf[k] = cs.id;

const indicators = [];
for (const k of Object.keys(DOCS)) for (const i of dumps[k].indicators) {
  indicators.push({ k, doc: DOCS[k], cs: csOf[k], famille: i.famille, label: i.label, at: i.at, sens: i.sens,
    familleTB: WF_FAMILLE[k], maillon: WF_MAILLON[k] });
}
const count = (arr, key) => arr.reduce((a, x) => { a[x[key]] = (a[x[key]] || 0) + 1; return a; }, {});
const data = {
  total: indicators.length,
  parFamille: count(indicators, 'familleTB'),
  parMaillon: count(indicators, 'maillon'),
  parFamilleNature: {}, parMaillonWf: {},
  indicators,
};
for (const f of FAMILLES) data.parFamilleNature[f.id] = count(indicators.filter(i => i.familleTB === f.id), 'famille');
for (const m of MAILLONS) data.parMaillonWf[m.id] = count(indicators.filter(i => i.maillon === m.id), 'k');
fs.writeFileSync(path.join(__dirname, 'analytique_data.json'), JSON.stringify(data, null, 1), 'utf8');
console.log(`${data.total} indicateurs · familles :`, data.parFamille, '· maillons :', data.parMaillon);
module.exports = data;
