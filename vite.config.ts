import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// Configuration Vite — alias '@' vers src/ et plugin Vue.
// sql.js est un module CommonJS : on force son pré-bundling par esbuild pour
// obtenir un export `default` ESM valide (sinon erreur "doesn't provide an
// export named: default" en dev). Le binaire WASM est importé via '?url'.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    include: ['sql.js'],
  },
})
