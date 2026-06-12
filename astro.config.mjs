import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind()],
  // For GitHub Pages sub-path deployment, uncomment and set these:
  // site: 'https://YOUR_USERNAME.github.io',
  // base: '/YOUR_REPO_NAME',
});
