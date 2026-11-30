import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { initDatabase } from './db/sqlite'
import { useProjectStore } from './stores/useProjectStore'
import { useBankStore } from './stores/useBankStore'
import './style.css'

// Point d'entrée : on initialise SQLite (WASM) AVANT de monter l'app, puis
// on hydrate les stores Pinia depuis la base.
async function bootstrap(): Promise<void> {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(router)

  await initDatabase()
  useProjectStore().hydrate()
  useBankStore().hydrate()

  app.mount('#app')
}

void bootstrap()
