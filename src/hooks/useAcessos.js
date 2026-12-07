/**
 * useAcessos.js
 * -------------
 * Hook para buscar registros da tabela `acessos` no Supabase.
 * Usado pela aba "Acessos" na página de Relatórios.
 *
 * Em modo DEMO (sem Supabase configurado), retorna dados fictícios
 * para demonstração visual da funcionalidade.
 */

import { useState, useEffect, useCallback } from 'react'
import { supabase }                          from '../lib/supabase'
import { isDemo }                            from '../lib/constants'

/** Dados fictícios usados no modo demo */
const DEMO_ACESSOS = [
  { id: 'a1', nome: 'João Silva',     departamento: 'TI',          acessado_em: new Date(Date.now() - 3600000).toISOString()    },
  { id: 'a2', nome: 'Maria Santos',   departamento: 'Compras',     acessado_em: new Date(Date.now() - 7200000).toISOString()    },
  { id: 'a3', nome: 'Pedro Alves',    departamento: 'Produção',    acessado_em: new Date(Date.now() - 86400000).toISOString()   },
  { id: 'a4', nome: 'Ana Costa',      departamento: 'TI',          acessado_em: new Date(Date.now() - 172800000).toISOString()  },
  { id: 'a5', nome: 'Carlos Lima',    departamento: 'RH',          acessado_em: new Date(Date.now() - 259200000).toISOString()  },
  { id: 'a6', nome: 'Lucia Ferreira', departamento: 'Financeiro',  acessado_em: new Date(Date.now() - 345600000).toISOString()  },
  { id: 'a7', nome: 'João Silva',     departamento: 'TI',          acessado_em: new Date(Date.now() - 432000000).toISOString()  },
  { id: 'a8', nome: 'Maria Santos',   departamento: 'Compras',     acessado_em: new Date(Date.now() - 518400000).toISOString()  },
]

/**
 * @param {{ dias?: number }} options - Número de dias para filtrar (padrão: 30)
 * @returns {{ acessos: Array, loading: boolean, error: string|null, refetch: Function }}
 */
export function useAcessos({ dias = 30 } = {}) {
  const [acessos,  setAcessos]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const fetchAcessos = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (isDemo()) {
      await new Promise(r => setTimeout(r, 200))
      const cutoff = new Date(Date.now() - dias * 86400000)
      setAcessos(DEMO_ACESSOS.filter(a => new Date(a.acessado_em) >= cutoff))
      setLoading(false)
      return
    }

    const cutoff = new Date(Date.now() - dias * 86400000).toISOString()
    const { data, error: err } = await supabase
      .from('acessos')
      .select('*')
      .gte('acessado_em', cutoff)
      .order('acessado_em', { ascending: false })
      .limit(500)

    if (err) {
      setError(err.message)
      setAcessos([])
    } else {
      setAcessos(data || [])
    }
    setLoading(false)
  }, [dias])

  useEffect(() => {
    fetchAcessos()
  }, [fetchAcessos])

  return { acessos, loading, error, refetch: fetchAcessos }
}
