import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // La vista estática resuelve módulos locales y public sin generar dist.
  plugins: [{
    name: 'static-preview',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/<base data-preview[^>]*>\s*<script type="importmap">.*?<\/script>/, '')
        .replace('../src/hd2d/pilot.js', './src/hd2d/pilot.js'),
    },
  }],
  server: {
    host: process.env.HOST || '0.0.0.0',
    port: Number(process.env.PORT) || 5173,
    strictPort: false,
  },
  preview: {
    host: process.env.HOST || '0.0.0.0',
    port: Number(process.env.PORT) || 4173,
    strictPort: false,
  },
  build: {
    rolldownOptions: {output:{entryFileNames:'assets/escudo.js'}},
    target: 'es2022',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});
