import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Le graphe est lu directement dans corpus/graph/graph.json : une seule source, pas de copie.
const graphFile = fileURLToPath(new URL('../corpus/graph/graph.json', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@graph': graphFile } },
  server: { fs: { allow: ['..'] }, port: 5173 },
  // `npm run presentation` : construction puis service du dossier dist. Port fixe pour que l'adresse
  // soit connue d'avance, et ecoute sur la boucle locale seulement — la plateforme n'a rien a faire
  // sur le reseau d'une salle, et le dossier construit ne depend d'aucune requete exterieure.
  preview: { port: 4173, strictPort: true, host: '127.0.0.1' },
});
