import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const PRIVADAS = /\/(aula|admin|certificado|gracias)(\/|$)/;

export default defineConfig({
  site: 'https://alfabetizacionenia.com',
  output: 'static',
  trailingSlash: 'never',
  // El CSS pesa unos 5 KB comprimido: dentro del HTML ahorra una petición que bloquea el pintado.
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [preact({ compat: true }), mdx(), sitemap({ filter: (p) => !PRIVADAS.test(new URL(p).pathname) })],
});
