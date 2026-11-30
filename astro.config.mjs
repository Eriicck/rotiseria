// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Sitio estático: se publica la carpeta dist/ en Netlify
export default defineConfig({
  site: 'https://rotiseriaweb.netlify.app',
  integrations: [react()],
  trailingSlash: 'ignore',
});
