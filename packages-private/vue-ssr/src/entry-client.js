import './style.css'
import { createApp } from './main'

// Parse query from window.location
const urlObj = new URL(window.location.href)
const query = Object.fromEntries(urlObj.searchParams)

const { app, pinia, router } = createApp({ query })
if (window.__PINIA__) {
  pinia.state.value = window.__PINIA__
}

router.isReady().then(() => {
  app.mount('#app')
})
