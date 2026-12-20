/// <reference types="vitest" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Child privacy: the built site may only talk to itself. No external requests of any kind.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'little-teacher-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<!--CSP-->',
        `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

export default defineConfig({
  base: '/littleteacher/',
  plugins: [react(), cspPlugin()],
  build: { assetsInlineLimit: 0 },
  test: {
    environment: 'node', // src/game is pure logic; use 'jsdom' per-file for component tests
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
