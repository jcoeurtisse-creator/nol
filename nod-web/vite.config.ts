import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const pdfWasmFiles = [
  'jbig2.wasm',
  'jbig2_nowasm_fallback.js',
  'openjpeg.wasm',
  'openjpeg_nowasm_fallback.js',
  'qcms_bg.wasm',
];

function pdfWasmAssets(): Plugin {
  const directory = resolve('node_modules/pdfjs-dist/wasm');
  let building = false;
  return {
    name: 'pdfjs-wasm-assets',
    configResolved(config) {
      building = config.command === 'build';
    },
    configureServer(server) {
      server.middlewares.use('/pdfjs/wasm', (request, response, next) => {
        const filename = (request.url ?? '').split('?')[0].replace(/^\/+/, '');
        if (!pdfWasmFiles.includes(filename)) return next();
        void readFile(resolve(directory, filename))
          .then((contents) => {
            response.setHeader(
              'Content-Type',
              filename.endsWith('.wasm') ? 'application/wasm' : 'text/javascript; charset=utf-8',
            );
            response.setHeader('Cache-Control', 'no-cache');
            response.end(contents);
          })
          .catch(next);
      });
    },
    async buildStart() {
      if (!building) return;
      await Promise.all(
        pdfWasmFiles.map(async (fileName) => {
          this.emitFile({
            type: 'asset',
            fileName: `pdfjs/wasm/${fileName}`,
            source: await readFile(resolve(directory, fileName)),
          });
        }),
      );
    },
  };
}

export default defineConfig({
  plugins: [pdfWasmAssets(), react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: ['.litng.ai', 'localhost', '127.0.0.1', '0.0.0.0'],
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4311',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
