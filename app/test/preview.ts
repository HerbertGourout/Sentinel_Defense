/**
 * Aperçu SVG des mises en page sans navigateur : `npx tsx test/preview.ts [dossier]`.
 * Utile pour contrôler une mise en page (positions, arêtes) avant de lancer l'application,
 * et pour produire une image de référence dans une revue.
 *
 * Le rendu lui-même est dans src/graph/svg.ts : c'est le même code que l'export SVG de la barre d'outils.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assertGraph, buildIndex } from '../src/graph/index';
import { capabilityMapLayout, focusLayout, parcoursLayout, workflowLayout, type Layout } from '../src/graph/layout';
import { layoutToSvg } from '../src/graph/svg';
import { orient, type Direction } from '../src/graph/viewOptions';
import { PALETTES } from '../src/theme';

const file = fileURLToPath(new URL('../../corpus/graph/graph.json', import.meta.url));
const ix = buildIndex(assertGraph(JSON.parse(readFileSync(file, 'utf8'))));
const outDir = process.argv[2] ?? fileURLToPath(new URL('./preview', import.meta.url));
mkdirSync(outDir, { recursive: true });

const write = (name: string, l: Layout, title: string) => {
  writeFileSync(`${outDir}/${name}.svg`, layoutToSvg(l, { title, colors: PALETTES.charte }), 'utf8');
  console.log(`${outDir}/${name}.svg`);
};

write('carte', capabilityMapLayout(ix), 'Carte des capacités');
for (const cs of ['CS01', 'CS06']) write(`focus_${cs}`, focusLayout(ix, cs), `Focus ${cs}`);
write('flux_orientation', workflowLayout(ix, 'wf:orientation'), 'Flux — Orientation et plan de recherche');
for (const cs of ['CS01', 'CS06', 'CS10']) write(`parcours_${cs}`, parcoursLayout(ix, cs), `Parcours de ${cs}`);

// un aperçu par sens de lecture, pour contrôler la réorientation
for (const d of ['TB', 'LR', 'RL', 'BT'] as Direction[]) {
  write(`carte_${d}`, orient(capabilityMapLayout(ix), d), `Carte des capacités — ${d}`);
  write(`flux_orientation_${d}`, orient(workflowLayout(ix, 'wf:orientation'), d), `Flux — Orientation — ${d}`);
}

// le thème sombre, sur une vue
writeFileSync(`${outDir}/carte_sombre.svg`, layoutToSvg(capabilityMapLayout(ix), { title: 'Carte des capacités — thème sombre', colors: PALETTES.sombre }), 'utf8');
console.log(`${outDir}/carte_sombre.svg`);
