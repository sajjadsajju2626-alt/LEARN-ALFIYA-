import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'serve-standalone-html-copy',
      configureServer(server) {
        server.middlewares.use('/alfiyyah-standalone.html', (_req, res) => {
          const htmlPath = path.resolve(__dirname, 'index.html');
          if (!fs.existsSync(htmlPath)) {
            res.statusCode = 404;
            res.end('index.html not found');
            return;
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(fs.readFileSync(htmlPath, 'utf-8'));
        });
      },
    },
  ],
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
