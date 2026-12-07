/**
 * usePWAInstall.js
 * ----------------
 * Captura o evento nativo `beforeinstallprompt` do navegador e expõe:
 *  - `podeInstalar`  → true quando o navegador está pronto para instalar
 *  - `instalar()`    → dispara o prompt de instalação
 *  - `instalado`     → true depois que o usuário aceitar
 *
 * O evento só é disparado em navegadores compatíveis (Chrome/Edge) quando:
 *  1. O site está em HTTPS (ou localhost)
 *  2. O manifest.json está correto
 *  3. O service worker está registrado
 *  4. O app ainda NÃO está instalado
 */

import { useState, useEffect } from 'react'

export function usePWAInstall() {
  const [promptEvento, setPromptEvento] = useState(null)
  const [podeInstalar, setPodeInstalar] = useState(false)
  const [instalado, setInstalado]       = useState(false)

  useEffect(() => {
    // Escuta o momento em que o navegador está pronto para instalar
    const handler = (e) => {
      e.preventDefault()          // evita o mini-banner automático do Chrome
      setPromptEvento(e)
      setPodeInstalar(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    // Detecta quando o usuário já instalou (via janela standalone)
    const instalouHandler = () => {
      setPodeInstalar(false)
      setInstalado(true)
    }
    window.addEventListener('appinstalled', instalouHandler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', instalouHandler)
    }
  }, [])

  /** Dispara o prompt do navegador */
  async function instalar() {
    if (!promptEvento) return
    promptEvento.prompt()
    const { outcome } = await promptEvento.userChoice
    if (outcome === 'accepted') {
      setInstalado(true)
      setPodeInstalar(false)
    }
    setPromptEvento(null)
  }

  return { podeInstalar, instalar, instalado }
}
