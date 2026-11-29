import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export default defineConfig({
  envDir: '../../',
  build: { outDir: 'dist', target: 'es2022', sourcemap: false },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1', allowedHosts: true },
  plugins: [{
    name: 'versioned-public-shell',
    generateBundle(_options,bundle) {
      const assets=Object.keys(bundle).filter(n=>n.startsWith('assets/'));
      const version=createHash('sha256').update(assets.join('|')).digest('hex').slice(0,16);
      const source=readFileSync(new URL('./public/sw.js',import.meta.url),'utf8')
        .replace("const VERSION = 'wp-pwa-v1';",`const VERSION = 'wp-pwa-${version}';`)
        .replace('const SHELL = [',`const SHELL = [${assets.map(n=>JSON.stringify('/'+n)).join(',')},`);
      this.emitFile({type:'asset',fileName:'sw.js',source});
    },
  }],
});
