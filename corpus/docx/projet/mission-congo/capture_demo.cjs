/**
 * SENTINEL-DEFENSE — écrans de secours de la démonstration (PDF 14), capturés en mode présentation.
 *
 *   (cd app && npm run presentation)   puis, depuis la racine :
 *   node corpus/docx/projet/mission-congo/capture_demo.cjs "<chemin de corpus/node_modules/playwright>"
 *
 * Le parcours est celui du guide de mission : carte, une capacité, le logigramme du BRQ chapitre par
 * chapitre, la Phase 0 jalon par jalon, puis la séquence « incident sur le terrain » (collecte, gestion
 * des alertes, parcours de l'aide à la décision, orientation, point 24). Le mode présentation masque le bandeau
 * et ses totaux.
 */
const path = require('path');
const { chromium } = require(process.argv[2]);
const OUT = path.join(__dirname, 'captures');
require('fs').mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:4173/';

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
  const errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  let n = 0;
  const shot = async (nom) => { await p.waitForTimeout(1600); await p.screenshot({ path: path.join(OUT, `${String(++n).padStart(2, '0')}_${nom}.png`) }); };
  const presenter = async (hash) => {
    if (await p.$('.sd-present')) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
    await p.goto(BASE + hash); await p.waitForTimeout(1200);
    await p.click('button[title^="Mode présentation"]'); await p.waitForTimeout(600);
  };
  const avancer = async (k) => { for (let i = 0; i < k; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(350); } };

  await presenter('#/carte'); await shot('carte_des_capacites');
  await presenter('#/capacite/CS06'); await shot('capacite_CS06');
  // le logigramme du BRQ, déroulé depuis le début : un cadrage par chapitre
  await presenter('#/flux/brq');
  await p.click('.sd-present button[aria-label="Revenir au début"]').catch(() => {});
  const chapitres = await p.$$eval('.sd-phases button', bs => bs.length);
  for (let c = 0; c < chapitres; c++) {
    await p.click(`.sd-phases button:nth-child(${c + 1})`);
    await avancer(1);
    await shot(`logigramme_BRQ_chapitre_${c + 1}`);
  }
  // la Phase 0, jalon par jalon
  await presenter('#/phase0');
  const jalons = await p.$$eval('.sd-phases button', bs => bs.length);
  await shot('phase0_jalon_1');
  for (let j = 2; j <= jalons; j++) { await avancer(1); await shot(`phase0_jalon_${j}`); }
  // la séquence « incident sur le terrain » : chaque chapitre révélé pas à pas jusqu'à être complet
  const depuisLeDebut = async (hash, pas) => {
    await presenter(hash);
    await p.click('.sd-present button[aria-label="Revenir au début"]').catch(() => {});
    await p.waitForTimeout(400);
    await avancer(pas);
  };
  await depuisLeDebut('#/flux/collecte', 11); await shot('incident_A_collecte_controle_local');
  await depuisLeDebut('#/flux/alertes', 7); await shot('incident_B_alertes_voie_reflexe');
  // le parcours de l'aide à la décision : l'alerte immédiate entre chez le commandement
  await presenter('#/parcours/CS07'); await shot('incident_C_parcours_aide_decision');
  await depuisLeDebut('#/flux/orientation', 15); await shot('incident_D_orientation_urgence');
  // le point 24 se lit dans l'inspecteur : capture hors présentation
  if (await p.$('.sd-present')) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  await p.goto(BASE + '#/registre?n=point:24'); await p.waitForTimeout(1500);
  await shot('incident_E_point_24');
  console.log('captures :', n, '· erreurs :', JSON.stringify(errors));
  await b.close();
})();
