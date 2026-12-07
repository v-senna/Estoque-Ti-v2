import { usePlanta } from '../context/PlantaContext'
import { demoPlanta, persistirDemoPlanta } from '../lib/plantas'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { isDemo } from '../lib/constants'

export function useMovimentacoes({ equipamentoId = null, limit = 50 } = {}) {
  const { planta } = usePlanta()
  const [movimentacoes, setMovimentacoes] = useState([])
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState(null)

  const fetchMovimentacoes = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (isDemo()) {
      await new Promise(r => setTimeout(r, 300))
      let data = demoPlanta(planta).movimentacoes
      if (equipamentoId) data = data.filter(m => m.equipamento_id === equipamentoId)
      // Enriquecer com nome do equipamento
      const enriched = data.map(m => ({
        ...m,
        equipamento: demoPlanta(planta).equipamentos.find(e => e.id === m.equipamento_id) || null,
      }))
      setMovimentacoes(enriched)
      setLoading(false)
      return
    }

    // Buscar o histórico diretamente para não perder movimentações quando
    // um relacionamento PostgREST ou a consulta de equipamentos falhar.
    let query = supabase
      .from('movimentacoes')
      .select('*')
      .eq('planta_id', planta)
      .order('data_movimentacao', { ascending: false })
      .limit(limit)

    if (equipamentoId) query = query.eq('equipamento_id', equipamentoId)

    const { data, error: err } = await query

    if (err) {
      setError('Falha ao consultar movimentações da planta ' + planta + ': ' + err.message)
      setMovimentacoes([])
    } else {
      const registros = data || []
      const ids = [...new Set(registros.map(m => m.equipamento_id).filter(Boolean))]
      let nomes = new Map()

      if (ids.length) {
        const { data: itens, error: erroItens } = await supabase
          .from('equipamentos')
          .select('id,codigo,nome,categoria')
          .eq('planta_id', planta)
          .in('id', ids)

        if (erroItens) {
          // A falha no detalhe não deve ocultar um histórico já registrado.
          setError('Movimentações carregadas, mas alguns nomes de equipamentos não puderam ser consultados: ' + erroItens.message)
        } else {
          nomes = new Map((itens || []).map(item => [item.id, item]))
        }
      }

      setMovimentacoes(registros.map(m => ({
        ...m,
        equipamento: nomes.get(m.equipamento_id) || null,
      })))
    }
    setLoading(false)
  }, [equipamentoId, limit, planta])

  useEffect(() => {
    fetchMovimentacoes()
    if (isDemo() || !planta) return

    // Atualiza a tela quando outro usuário movimenta estoque na mesma planta.
    // Sem depender exclusivamente do Realtime: ao voltar para a aba, recarrega.
    const channel = supabase
      .channel(`movimentacoes-${planta}-${equipamentoId || 'todos'}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'movimentacoes',
        filter: `planta_id=eq.${planta}`,
      }, () => { fetchMovimentacoes() })
      .subscribe()

    const atualizarAoVoltar = () => {
      if (document.visibilityState === 'visible') fetchMovimentacoes()
    }
    document.addEventListener('visibilitychange', atualizarAoVoltar)
    window.addEventListener('focus', fetchMovimentacoes)

    return () => {
      supabase.removeChannel(channel)
      document.removeEventListener('visibilitychange', atualizarAoVoltar)
      window.removeEventListener('focus', fetchMovimentacoes)
    }
  }, [fetchMovimentacoes, planta, equipamentoId])

  // Registra uma movimentação via RPC (atômica: atualiza estoque + grava histórico)
  const registrarMovimentacao = useCallback(async ({ equipamento_id, tipo, quantidade, usuario, departamento, observacao = '' }) => {
    if (!equipamento_id || !['ENTRADA', 'SAIDA'].includes(tipo) || !Number.isInteger(quantidade) || quantidade <= 0 || !usuario) {
      return { error: 'Preencha todos os campos obrigatórios.' }
    }

    if (isDemo()) {
      const equip = demoPlanta(planta).equipamentos.find(e => e.id === equipamento_id)
      if (!equip) return { error: 'Equipamento não encontrado.' }

      if (tipo === 'SAIDA' && quantidade > equip.estoque_atual) {
        return {
          error: `Estoque insuficiente. Solicitado: ${quantidade} | Disponível: ${equip.estoque_atual}`
        }
      }

      // Atualiza demo data
      equip.estoque_atual += tipo === 'ENTRADA' ? quantidade : -quantidade

      const newMov = {
        id: String(Date.now()),
        equipamento_id,
        tipo,
        quantidade,
        usuario,
        departamento,
        observacao,
        data_movimentacao: new Date().toISOString(),
        equipamento: equip,
      }
      demoPlanta(planta).movimentacoes.unshift(newMov)
      persistirDemoPlanta(planta)
      setMovimentacoes(prev => [newMov, ...prev])
      return { error: null, data: newMov }
    }

    const { data, error: err } = await supabase.rpc('registrar_movimentacao', {
      p_planta_id: planta,
      p_equipamento_id: equipamento_id,
      p_tipo:           tipo,
      p_quantidade:     quantidade,
      p_usuario:        usuario,
      p_departamento:   departamento || 'T.I',
      p_observacao:     observacao,
    })

    if (err) return { error: err.message }

    const result = data
    if (!result?.sucesso) return { error: result?.erro || 'Erro ao registrar movimentação.' }

    await fetchMovimentacoes()
    return { error: null, data: result }
  }, [fetchMovimentacoes, planta])

  return { movimentacoes, loading, error, refetch: fetchMovimentacoes, registrarMovimentacao }
}
