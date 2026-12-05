import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the project at https://<owner>.github.io/<repo>/.
// BASE_PATH is set by the workflow from the repository name; "/" for a custom domain.
const base = process.env.BASE_PATH ?? '/AppRestore/';

export default defineConfig({
  base,
  plugins: [react()],
  build: { target: 'es2020', cssCodeSplit: false, sourcemap: false },
  server: { port: 5190 },
  preview: { port: 5191 },
});
