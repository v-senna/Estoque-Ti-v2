import { usePlanta } from '../context/PlantaContext'
import { demoPlanta, persistirDemoPlanta } from '../lib/plantas'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { isDemo } from '../lib/constants'

const novoUuid = () => crypto.randomUUID()

export function useEquipamentos() {
  const { planta } = usePlanta()
  const [equipamentos, setEquipamentos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchEquipamentos = useCallback(async () => {
    if (!planta) { setEquipamentos([]); setLoading(false); return }
    setLoading(true)
    setError(null)

    if (isDemo()) {
      await new Promise(r => setTimeout(r, 180))
      setEquipamentos([...demoPlanta(planta).equipamentos].sort((a,b) => a.nome.localeCompare(b.nome, 'pt-BR')))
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
    if (isDemo() || !planta) return
    const channel = supabase
      .channel(`equipamentos-${planta}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'equipamentos', filter: `planta_id=eq.${planta}` }, fetchEquipamentos)
      .subscribe()
    const refresh = () => { if (document.visibilityState === 'visible') fetchEquipamentos() }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', fetchEquipamentos)
    return () => {
      supabase.removeChannel(channel)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', fetchEquipamentos)
    }
  }, [fetchEquipamentos, planta])

  const upsertEquipamentos = useCallback(async (rows) => {
    if (!planta || !Array.isArray(rows) || !rows.length || rows.length > 1000) {
      return { error: { message: 'Informe entre 1 e 1000 equipamentos para importar.' } }
    }
    if (isDemo()) {
      const demo = demoPlanta(planta)
      const map = new Map(demo.equipamentos.map(e => [e.codigo, e]))
      for (const row of rows) {
        const atual = map.get(row.codigo)
        if (atual) {
          const saldo = Number(atual.estoque_atual) + Number(row.estoque_atual)
          if (!Number.isSafeInteger(saldo) || saldo > 2147483647) {
            return { error: { message: 'Limite de estoque excedido para ' + row.codigo } }
          }
          map.set(row.codigo, { ...atual, estoque_atual: saldo })
        } else {
          map.set(row.codigo, {
            ...row,
            planta_id: planta,
            unidade_medida: row.unidade_medida || 'UN',
            ativo: true,
            id: novoUuid(),
            qr_code_id: undefined,
            foto_data_url: '',
          })
          map.get(row.codigo).qr_code_id = map.get(row.codigo).id
        }
      }
      demo.equipamentos = Array.from(map.values())
      persistirDemoPlanta(planta)
      setEquipamentos([...demo.equipamentos])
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
    if (!planta) return { error: { message: 'Selecione uma planta.' } }
    if (isDemo()) {
      const demo = demoPlanta(planta)
      const id = novoUuid()
      const novo = {
        ...equipamento,
        id,
        planta_id: planta,
        qr_code_id: id,
        unidade_medida: equipamento.unidade_medida || 'UN',
        foto_data_url: equipamento.foto_data_url || '',
        criado_em: new Date().toISOString(),
      }
      demo.equipamentos.unshift(novo)
      persistirDemoPlanta(planta)
      setEquipamentos([...demo.equipamentos])
      return { error: null, data: novo }
    }
    const { error: err } = await supabase.from('equipamentos').insert({ ...equipamento, planta_id: planta })
    if (!err) await fetchEquipamentos()
    return { error: err }
  }

  const atualizarEquipamento = async (id, alteracoes) => {
    if (!planta || !id) return { error: { message: 'Selecione um equipamento válido.' } }
    if (isDemo()) {
      const demo = demoPlanta(planta)
      const index = demo.equipamentos.findIndex(item => item.id === id)
      if (index < 0) return { error: { message: 'Equipamento não encontrado.' } }
      const atual = demo.equipamentos[index]
      demo.equipamentos[index] = {
        ...atual,
        ...alteracoes,
        estoque_atual: atual.estoque_atual,
        qr_code_id: atual.id,
        foto_data_url: alteracoes.foto_data_url ?? atual.foto_data_url ?? '',
      }
      persistirDemoPlanta(planta)
      setEquipamentos([...demo.equipamentos])
      return { error: null }
    }
    const { codigo, nome, descricao, categoria, unidade_medida, ativo, estoque_minimo } = alteracoes
    const { data, error: err } = await supabase.from('equipamentos')
      .update({ codigo, nome, descricao, categoria, unidade_medida, ativo, estoque_minimo })
      .eq('id', id).eq('planta_id', planta)
      .select('id').single()
    if (!err && data) await fetchEquipamentos()
    return { error: err }
  }

  return { equipamentos, loading, error, refetch: fetchEquipamentos, upsertEquipamentos, criarEquipamento, atualizarEquipamento }
}
