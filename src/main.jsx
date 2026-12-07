import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    if (!registration) return
    const checkForUpdate = () => {
      if (navigator.onLine && document.visibilityState === 'visible') {
        registration.update().catch(error => {
          console.warn('[PWA] Não foi possível verificar atualizações:', error)
        })
      }
    }
    window.setInterval(checkForUpdate, 5 * 60 * 1000)
    window.addEventListener('online', checkForUpdate)
    document.addEventListener('visibilitychange', checkForUpdate)
    checkForUpdate()
  },
  onRegisterError(error) {
    console.warn('[PWA] Falha ao registrar atualização automática:', error)
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
