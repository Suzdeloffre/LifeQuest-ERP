/// <reference types="vite/client" />

// Permet d'importer le binaire WASM de sql.js comme URL.
declare module '*.wasm?url' {
  const src: string
  export default src
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}
