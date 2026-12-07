#!/usr/bin/env node
/**
 * Builds the portfolio admin (Sveltia CMS) into public/admin/cms/.
 *
 *   npm run admin:build            (runs automatically before `dev` and `build`)
 *   npm run admin:build -- --force (rebuild even if it is up to date)
 *
 * Why a build step: the CDN copy of Sveltia CMS loads its code from unpkg.com
 * and its fonts from jsDelivr. The npm package's ES module build serves
 * everything (code, fonts, workers, WebAssembly) from our own site, but it
 * imports a few libraries by package name, so it has to go through a bundler.
 * Vite (installed with Astro) bundles it in a couple of seconds.
 *
 * Output (gitignored, rebuilt on every fresh install, e.g. on Render):
 *   public/admin/cms/main.js          entry, loaded by public/admin/index.html
 *   public/admin/cms/chunks/*         code split by Sveltia (content-hashed)
 *   public/admin/cms/assets/*         fonts, workers, WebAssembly (content-hashed)
 *
 * Astro copies public/ into the build as is, so the admin ends up at
 * /admin/ on the live site. The page itself (index.html) and the CMS
 * configuration (config.yml) live next to this folder and are committed.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/admin/cms');
// Not "sveltia-cms.js": Sveltia warns about a module script with that name,
// a check meant for its CDN build, which is not an ES module.
const entryFile = 'main.js';
// The stamp lives outside public/ so it is never published.
const stampFile = join(root, 'node_modules/.cache/anjora-admin/stamp.json');
const force = process.argv.includes('--force');

const require = createRequire(import.meta.url);
// The package only exports its entry, so find package.json from there.
const cmsEntry = require.resolve('@sveltia/cms');
const cmsPkg = JSON.parse(await readFile(join(dirname(cmsEntry), '../package.json'), 'utf8'));
const vitePkg = JSON.parse(await readFile(require.resolve('vite/package.json'), 'utf8'));
const self = await readFile(fileURLToPath(import.meta.url), 'utf8');

// Rebuild only when Sveltia, Vite or this script changed (or the output is gone).
const stamp = JSON.stringify({ cms: cmsPkg.version, vite: vitePkg.version, script: hash(self) });
if (!force && existsSync(join(outDir, entryFile)) && existsSync(stampFile)) {
  if ((await readFile(stampFile, 'utf8')) === stamp) {
    console.log(`Admin (Sveltia CMS ${cmsPkg.version}) is up to date in ${relative(root, outDir)}/.`);
    process.exit(0);
  }
}

const started = Date.now();
const { build } = await import('vite');
const VIRTUAL_ENTRY = 'virtual:anjora-admin';

await build({
  configFile: false,
  envDir: false,
  root,
  // Where the files are served, so font, worker and WebAssembly URLs resolve.
  base: '/admin/cms/',
  logLevel: 'warn',
  publicDir: false,
  plugins: [
    {
      // The entry: start the CMS. It reads /admin/config.yml next to the page.
      name: 'anjora-admin-entry',
      resolveId: (id) => (id === VIRTUAL_ENTRY ? `\0${VIRTUAL_ENTRY}` : null),
      load: (id) => (id === `\0${VIRTUAL_ENTRY}` ? "import { init } from '@sveltia/cms';\ninit();\n" : null),
    },
  ],
  build: {
    outDir,
    emptyOutDir: true,
    // Sveltia ships modern code: do not transpile it for older browsers.
    target: 'esnext',
    sourcemap: false,
    // Never inline files as data: URLs (fonts, WebAssembly, workers).
    assetsInlineLimit: 0,
    modulePreload: false,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 10_000,
    rollupOptions: {
      input: VIRTUAL_ENTRY,
      output: {
        entryFileNames: entryFile,
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});

await mkdir(dirname(stampFile), { recursive: true });
await writeFile(stampFile, stamp);
console.log(
  `Built the admin (Sveltia CMS ${cmsPkg.version}) into ${relative(root, outDir)}/ in ${((Date.now() - started) / 1000).toFixed(1)} s.`,
);

/** Small, dependency-free string hash (FNV-1a). */
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}
