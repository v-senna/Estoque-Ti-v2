import { usePlanta } from '../context/PlantaContext'
import { demoPlanta } from '../lib/plantas'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { isDemo } from '../lib/constants'

export function useEquipamentos() {
  const { planta } = usePlanta()
  const [equipamentos, setEquipamentos] = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)

  const fetchEquipamentos = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (isDemo()) {
      await new Promise(r => setTimeout(r, 400)) // simula latência
      setEquipamentos(demoPlanta(planta).equipamentos)
      setLoading(false)
      return
    }

    const { data, error: err } = await supabase
      .from('equipamentos')
      .select('*').eq('planta_id', planta)
      .order('nome')

    if (err) {
      setError(err.message)
      setEquipamentos([])
    } else {
      setEquipamentos(data || [])
    }
    setLoading(false)
  }, [planta])

  useEffect(() => {
    fetchEquipamentos()

    if (!isDemo()) {
      // Realtime: escuta mudanças na tabela
      const channel = supabase
        .channel(`equipamentos-${planta}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'equipamentos', filter: `planta_id=eq.${planta}` }, () => {
          fetchEquipamentos()
        })
        .subscribe()

      return () => { supabase.removeChannel(channel) }
    }
  }, [fetchEquipamentos, planta])

  const upsertEquipamentos = useCallback(async (rows) => {
    if (!planta || !Array.isArray(rows) || !rows.length || rows.length > 1000) {
      return { error: { message:'Informe entre 1 e 1000 equipamentos para importar.' } }
    }
    if (isDemo()) {
      const map = new Map(demoPlanta(planta).equipamentos.map(e => [e.codigo, e]))
      for (const r of rows) {
        const atual = map.get(r.codigo)
        if (atual) {
          const saldo = Number(atual.estoque_atual) + Number(r.estoque_atual)
          if (!Number.isSafeInteger(saldo) || saldo > 2147483647) {
            return { error: { message:'Limite de estoque excedido para '+r.codigo } }
          }
          map.set(r.codigo, { ...atual, estoque_atual: saldo })
        } else {
          map.set(r.codigo, {
            ...r, planta_id: planta, unidade_medida: 'UN', ativo:true,
            id: `${planta}-${crypto.randomUUID()}`,
          })
        }
      }
      demoPlanta(planta).equipamentos = Array.from(map.values())
      setEquipamentos(demoPlanta(planta).equipamentos)
      return { error: null }
    }

    const { data, error: err } = await supabase.rpc('importar_equipamentos_somando', {
      p_planta_id: planta,
      p_itens: rows,
    })
    if (!err) await fetchEquipamentos()
    return { error: err, data }
  }, [fetchEquipamentos, planta])

  const criarEquipamento = async (equipamento) => {
    if (!planta || isDemo()) return {error: {message:'Supabase não configurado.'}}
    const {error:err}=await supabase.from('equipamentos').insert({...equipamento,planta_id:planta})
    if(!err) await fetchEquipamentos()
    return {error:err}
  }
  const atualizarEquipamento = async (id, alteracoes) => {
    if (!planta || !id || isDemo()) return {error:{message:'Não é possível editar sem uma sessão válida.'}}
    // Campos de estoque não são editáveis por aqui; evitar sobrescrita acidental do saldo.
    const { codigo, nome, descricao, categoria, unidade_medida, ativo, estoque_minimo } = alteracoes
    const {data,error:err} = await supabase.from('equipamentos')
      .update({codigo, nome, descricao, categoria, unidade_medida, ativo, estoque_minimo})
      .eq('id',id).eq('planta_id',planta)
      .select('id').single()
    if(!err && data) await fetchEquipamentos()
    return {error:err}
  }
  return { equipamentos, loading, error, refetch: fetchEquipamentos, upsertEquipamentos, criarEquipamento, atualizarEquipamento }
}
