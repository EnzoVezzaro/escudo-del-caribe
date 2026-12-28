import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  // Old assets in public are references for the OhMyGame canvas, not runtime files.
  // Only explicitly imported newly produced assets may be bundled by the new game.
  publicDir: false,
  server: {host: process.env.HOST || '0.0.0.0', port: Number(process.env.PORT) || 5173, strictPort:false},
  build: {target:'es2022',outDir:'dist',assetsDir:'assets',sourcemap:false}
});
