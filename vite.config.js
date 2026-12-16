import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// base './' lets the built site work on GitHub Pages sub-paths,
// Cloudflare Pages and Vercel without changes (routing is hash-based).
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
});
