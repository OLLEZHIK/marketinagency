// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';

export default defineConfig({
  site: 'https://plimvy.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/thanks') && (existsSync('./public/team') || !page.endsWith('/team')) }),
  ],
});
