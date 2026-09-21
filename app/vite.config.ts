import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Le graphe est lu directement dans corpus/graph/graph.json : une seule source, pas de copie.
const graphFile = fileURLToPath(new URL('../corpus/graph/graph.json', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@graph': graphFile } },
  server: { fs: { allow: ['..'] }, port: 5173 },
});
