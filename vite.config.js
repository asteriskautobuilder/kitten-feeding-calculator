import { defineConfig } from 'vite';

export default defineConfig({
  base: '/kitten-feeding-calculator/',
  test: {
    include: ['src/**/*.test.js'],
  },
});
