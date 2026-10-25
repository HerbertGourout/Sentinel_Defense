#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Contrôle de la source « profils et outils de réalisation » (realisation_content.js).
 *
 *   node realisation_check.js            # contrôle complet : les 25 logigrammes doivent être décrits
 *   node realisation_check.js orientation collecte   # contrôle limité à ces logigrammes
 *
 * Utilisé aussi par build_realisation_docx.js, qui refuse de générer un document incomplet.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { FAMILLES, PROFILS, OUTILS, COUCHES, LOGIGRAMMES, COMPOSANTS } = require('./realisation_content.js');

const CLES = ['orientation', 'collecte', 'qualification', 'offline', 'structuration', 'validation', 'memoire', 'recherche',
  'geospatial', 'detection', 'alertes', 'production', 'brq', 'decision', 'execution', 'logistique', 'diffusion', 'acces',
  'audit', 'incident', 'ia', 'continuite', 'homologation', 'habilitations', 'retex'];

// services habilitants de chaque logigramme, lus dans les exports des documents Word
const services = (cle) => {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dump', `${cle}.json`), 'utf8'));
  return (d.services || []).map(s => s.ref || s.num || s.id);
};

function regles(texte, ou, ko) {
  if (typeof texte !== 'string' || !texte.trim()) return ko(`${ou} : texte vide`);
  if (texte.includes('—')) ko(`${ou} : tiret long`);
  if (texte.includes('→')) ko(`${ou} : flèche`);
  if (/workflow/i.test(texte)) ko(`${ou} : « workflow »`);
  if (/’/.test(texte)) ko(`${ou} : apostrophe typographique`);
  if (/,\s+(pas|jamais)\s/i.test(texte) || /\bet non (pas )?(un|une|des|le|la|les|l')/i.test(texte) || /ce n'est pas .{0,60}: c'est/i.test(texte)) ko(`${ou} : antithèse`);
  if (/\b\d+([,.]\d+)?\s*(%|ETP|personnes|mois|jours|semaines|heures|FCFA|euros?|millions?)\b/i.test(texte)) ko(`${ou} : chiffre (effectif, durée, montant ou pourcentage)`);
  if (/\bC\d\d\b/.test(texte)) ko(`${ou} : référence Cnn dans le texte (la mettre dans « services »)`);
}

function controler(cles = CLES, { complet = true } = {}) {
  const erreurs = [];
  const ko = (m) => erreurs.push(m);
  for (const [id, p] of Object.entries(PROFILS)) {
    if (!FAMILLES.includes(p.famille)) ko(`profil ${id} : famille inconnue « ${p.famille} »`);
    regles(p.intitule, `profil ${id} intitulé`, ko); regles(p.role, `profil ${id} rôle`, ko);
  }
  for (const [id, o] of Object.entries(OUTILS)) {
    if (!COUCHES[o.couche]) ko(`outil ${id} : couche inconnue ${o.couche}`);
    regles(o.besoin, `outil ${id} besoin`, ko);
    if (!Array.isArray(o.candidats) || !o.candidats.length) ko(`outil ${id} : aucun candidat`);
  }
  // composants communs : mêmes règles d'écriture que le reste du document
  (COMPOSANTS || []).forEach((c, i) => {
    regles(c.nom, `composant ${i + 1} nom`, ko);
    regles(c.fonction, `composant ${i + 1} fonction`, ko);
  });
  if (complet) {
    const absents = CLES.filter(k => !LOGIGRAMMES[k]);
    if (absents.length) ko(`logigrammes non décrits : ${absents.join(' ')}`);
  }
  const inconnus = Object.keys(LOGIGRAMMES).filter(k => !CLES.includes(k));
  if (inconnus.length) ko(`clés inconnues : ${inconnus.join(' ')}`);
  for (const cle of cles) {
    const L = LOGIGRAMMES[cle];
    if (!L) { if (complet) continue; ko(`${cle} : non décrit`); continue; }
    const refs = services(cle);
    regles(L.enjeu, `${cle} enjeu`, ko);
    regles(L.vigilance, `${cle} vigilance`, ko);
    for (const [champ, cat, texte] of [['profils', PROFILS, 'role'], ['outils', OUTILS, 'usage']]) {
      const lignes = L[champ] || [];
      if (!lignes.length) ko(`${cle} : aucune ligne « ${champ} »`);
      const vus = new Set();
      lignes.forEach((l, i) => {
        const ou = `${cle} ${champ}[${i}] ${l.id}`;
        if (!cat[l.id]) ko(`${ou} : inconnu du catalogue`);
        if (vus.has(l.id)) ko(`${ou} : cité deux fois`);
        vus.add(l.id);
        regles(l[texte], `${ou} ${texte}`, ko);
        const sv = l.services || [];
        if (!Array.isArray(sv)) ko(`${ou} : « services » doit être une liste`);
        for (const r of sv) if (!refs.includes(r)) ko(`${ou} : service ${r} absent de ${cle}`);
      });
      const couverts = new Set(lignes.filter(l => champ === 'outils' || (PROFILS[l.id] && PROFILS[l.id].famille !== 'Côté institution')).flatMap(l => l.services || []));
      const nus = refs.filter(r => !couverts.has(r));
      if (nus.length) ko(`${cle} : services sans ${champ === 'profils' ? 'profil du programme' : 'outil'} : ${nus.join(' ')}`);
    }
    if (!(L.profils || []).some(l => l.id === 'referent-metier')) ko(`${cle} : le référent métier de l'institution manque`);
  }
  if (complet) {
    // le catalogue ne garde que ce qui sert : un profil transverse sert à l'ensemble du programme
    const L = Object.values(LOGIGRAMMES);
    for (const id of Object.keys(PROFILS)) if (!PROFILS[id].transverse && !L.some(x => (x.profils || []).some(l => l.id === id))) ko(`profil ${id} : cité par aucun logigramme`);
    for (const id of Object.keys(OUTILS)) if (!L.some(x => (x.outils || []).some(l => l.id === id))) ko(`outil ${id} : cité par aucun logigramme`);
  }
  return erreurs;
}

module.exports = { controler, CLES, services };

if (require.main === module) {
  const args = process.argv.slice(2);
  const e = args.length ? controler(args, { complet: false }) : controler();
  e.forEach(m => console.log('ERREUR ' + m));
  console.log(e.length ? `${e.length} erreur(s)` : 'OK');
  process.exit(e.length ? 1 : 0);
}
