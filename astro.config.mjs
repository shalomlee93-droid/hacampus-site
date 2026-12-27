import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Canonical production origin. GitHub Pages serves the custom domain at the root, so no `base`.
const site = process.env.PUBLIC_SITE_URL || 'https://www.ha-campus.co.il';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  i18n: {
    defaultLocale: 'he',
    locales: ['he', 'ar'],
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'he', locales: { he: 'he-IL', ar: 'ar-IL' } },
      filter: (page) => !/\/(thank-you|not-sent|404)\/?$/.test(page),
    }),
  ],
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  vite: {
    build: { chunkSizeWarningLimit: 700 },
    build: { cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari15'] },
  },
});
