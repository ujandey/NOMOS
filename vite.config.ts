import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { missionMiddleware } from './server/mission.mjs';

export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'nomos-mission',
    configureServer(server) { server.middlewares.use(missionMiddleware(loadEnv(mode, process.cwd(), 'NOMOS_'))); },
  }],
  resolve: {
    alias: {
      // lucide-react ESM dist has broken icon sub-path imports in this version.
      // The CJS bundle is a single file and resolves correctly with the bundler.
      'lucide-react': 'lucide-react/dist/cjs/lucide-react.js',
    },
  },
}));
