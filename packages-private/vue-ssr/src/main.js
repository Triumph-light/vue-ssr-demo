import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { QUERY_SYMBOL } from './composables/useQuery'
import { createRouter } from './router'

// SSR requires a fresh app instance per request, therefore we export a function
// that creates a fresh app instance. If using Vuex, we'd also be creating a
// fresh store here.
export function createApp(context = {}) {
  const app = createSSRApp(App)
  const pinia = createPinia()
  app.use(pinia)

  app.provide(QUERY_SYMBOL, context.query || {})

  const router = createRouter(typeof window === 'undefined')
  app.use(router)

  return { app, pinia, router }
}
