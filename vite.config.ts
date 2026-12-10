import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Packages the production build into a single self-contained dist/index.html
      // and exposes it at /alfiyyah-standalone.html during dev for in-app export.
      {
        name: 'single-file-html-packager',
        configureServer(server) {
          server.middlewares.use('/alfiyyah-standalone.html', (_req, res) => {
            const distHtmlPath = path.resolve(__dirname, 'dist/index.html');
            if (!fs.existsSync(distHtmlPath)) {
              res.statusCode = 404;
              res.setHeader('Content-Type', 'text/plain; charset=utf-8');
              res.end('Standalone HTML bundle not built yet.');
              return;
            }
            const html = fs.readFileSync(distHtmlPath, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(html);
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const indexPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexPath)) return;

          let html = fs.readFileSync(indexPath, 'utf-8');

          // Remove modulepreload hints since JS is inlined
          html = html.replace(/<link[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '');

          // Inline stylesheet links referencing built assets
          html = html.replace(
            /<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
            (match, href: string) => {
              if (/^https?:\/\//i.test(href)) return match;
              const cleanRel = href.replace(/^\//, '').replace(/^\.\//, '');
              const cssPath = path.join(distDir, cleanRel);
              if (!fs.existsSync(cssPath)) return match;
              const cssContent = fs
                .readFileSync(cssPath, 'utf-8')
                .replace(/<\/style/gi, '<\\/style');
              return `<style data-standalone-style="true">${cssContent}</style>`;
            }
          );

          // Inline built module script bundles cleanly (function replacer avoids $&/$' corruption)
          html = html.replace(
            /<script\s+[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>/gi,
            (match, src: string) => {
              if (/^https?:\/\//i.test(src)) return match;
              const cleanRel = src.replace(/^\//, '').replace(/^\.\//, '');
              const jsPath = path.join(distDir, cleanRel);
              if (!fs.existsSync(jsPath)) return match;
              const jsContent = fs
                .readFileSync(jsPath, 'utf-8')
                .replace(/<\/script/gi, '<\\/script');
              return `<script type="module" data-standalone-bundle="true">${jsContent}</script>`;
            }
          );

          fs.writeFileSync(indexPath, html, 'utf-8');
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      cssCodeSplit: false,
      assetsInlineLimit: 100_000_000,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
