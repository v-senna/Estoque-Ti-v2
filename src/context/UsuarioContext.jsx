/**
 * UsuarioContext.jsx
 * ------------------
 * Contexto React que disponibiliza o usuário atual para toda a árvore
 * de componentes, evitando prop drilling.
 *
 * Uso:
 *   // Qualquer componente filho pode consumir:
 *   import { useUsuario } from '../context/UsuarioContext'
 *   const { usuario, identificar, sair } = useUsuario()
 */

import { createContext, useContext } from 'react'
import { useUsuarioAtual }           from '../hooks/useUsuarioAtual'

/** @type {React.Context} */
const UsuarioContext = createContext(null)

/**
 * Provider que envolve o app inteiro.
 * Deve ser colocado acima de <BrowserRouter> em App.jsx.
 *
 * @param {{ children: React.ReactNode }} props
 */
export function UsuarioProvider({ children }) {
  const value = useUsuarioAtual()
  return (
    <UsuarioContext.Provider value={value}>
      {children}
    </UsuarioContext.Provider>
  )
}

/**
 * Hook de conveniência para consumir o contexto.
 * Lança erro se usado fora de <UsuarioProvider>.
 *
 * @returns {{ usuario: object|null, identificado: boolean, identificar: Function, sair: Function }}
 */
export function useUsuario() {
  const ctx = useContext(UsuarioContext)
  if (!ctx) throw new Error('useUsuario deve ser usado dentro de <UsuarioProvider>')
  return ctx
}
