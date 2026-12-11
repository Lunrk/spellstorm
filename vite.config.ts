import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths so the build works under a sub-path
  // such as https://lunrk.github.io/spellstorm/ (GitHub Pages).
  base: './',
  server: {
    host: '127.0.0.1',
  },
});
