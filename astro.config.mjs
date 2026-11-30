// @ts-check
import { defineConfig } from 'astro/config';

// Deploying under a sub-path (e.g. GitHub Pages project site)? Build with
//   BASE_PATH=/save-with-care/ SITE_URL=https://<org>.github.io npm run build
// scripts/postbuild.mjs then prefixes root-relative links written inside Markdown guides.
export default defineConfig({
  site: process.env.SITE_URL || process.env.URL || 'https://www.savewithcare.org',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
