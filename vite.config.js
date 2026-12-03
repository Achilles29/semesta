import { defineConfig } from 'vite';

import { stagedGameBuild } from './tools/publish-game-build.mjs';

export default defineConfig({
  plugins: [stagedGameBuild()],
  // PHP supplies the bundle URL; keep lazy chunks relative for root and /project/ installs.
  base: './',
  publicDir: 'public',
  build: {
    outDir: 'assets/game',
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      input: {game:'game-src/main.js',admin:'game-src/admin-main.js'},
    },
  },
});
