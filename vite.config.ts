import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Publish source maps with the build, so Sentry can fetch them and show
  // errors in our own files and lines instead of the minified bundle. The
  // repo is public, so this exposes nothing new.
  build: {
    sourcemap: true,
  },
   resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src/client"),
    },
  },
})
