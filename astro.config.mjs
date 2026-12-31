import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://rmax.ai',
  output: 'static',
  outDir: process.env.SITE_OUTPUT || './dist',
  compressHTML: false,
  integrations: [mdx({ smartypants: false }), react()],
  devToolbar: { enabled: false },
});
