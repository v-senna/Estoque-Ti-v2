import { useState, useMemo, useEffect } from 'react'
import { Search, X, AlertOctagon, CheckCircle2, User, Building2, FileText } from 'lucide-react'
import { useEquipamentos }  from '../hooks/useEquipamentos'
import { useMovimentacoes } from '../hooks/useMovimentacoes'
import { Badge }             from '../components/ui/Badge'
import { calcStatus, DEPARTAMENTOS } from '../lib/constants'
import { useUsuario }        from '../context/UsuarioContext'

export default function Movimentacao() {
  const { usuario: usuarioAtual }       = useUsuario()   // identidade da sessão
  const { equipamentos, loading: carregandoEquipamentos, error: erroEquipamentos } = useEquipamentos()
  const { registrarMovimentacao }       = useMovimentacoes()

  const [busca, setBusca]               = useState('')
  const [equipSelecionado, setEquip]    = useState(null)
  const [tipo, setTipo]                 = useState('SAIDA')
  const [quantidade, setQuantidade]     = useState('')
  // Identidade sempre derivada da sessão autenticada (nunca de texto digitado).
  const usuario = usuarioAtual?.nome || ''
  const [departamento, setDepartamento] = useState(usuarioAtual?.departamento || '')
  const [observacao, setObservacao]     = useState('')
  const [status, setStatus]             = useState('idle') // idle | loading | success | error
  const [mensagem, setMensagem]         = useState('')

  const equipamentosAtivos = useMemo(() => equipamentos.filter(e => e.ativo !== false), [equipamentos])
  const sugestoes = useMemo(() => {
    const b = busca.trim().toLowerCase()
    const lista = tipo === 'SAIDA' ? equipamentosAtivos : equipamentos
    // Na saída, a lista fica disponível mesmo antes de pesquisar.
    return lista.filter(e => !b || e.nome.toLowerCase().includes(b) || e.codigo.toLowerCase().includes(b))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }, [busca, equipamentos, equipamentosAtivos, tipo])

  useEffect(() => {
    // Evita movimentar um item selecionado em outra planta ou desativado
    // entre a seleção e o envio.
    if (equipSelecionado && !equipamentos.some(e => e.id === equipSelecionado.id && (tipo !== 'SAIDA' || e.ativo !== false))) {
      setEquip(null)
      setBusca('')
    }
  }, [equipamentos, equipSelecionado, tipo])

  const selecionarEquip = (e) => {
    if (tipo === 'SAIDA' && e.ativo === false) return
    setEquip(e)
    setBusca(e.nome)
    setQuantidade('')
  }
  const trocarTipo = (novoTipo) => {
    if (novoTipo === tipo) return
    setTipo(novoTipo)
    setEquip(null)
    setBusca('')
    setQuantidade('')
    setMensagem('')
  }

  const resetForm = () => {
    setEquip(null)
    setBusca('')
    setQuantidade('')
    setObservacao('')
    setStatus('idle')
    setMensagem('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!usuarioAtual?.id || !usuario) return setMensagem('Não foi possível identificar o usuário autenticado. Entre novamente.')
    if (!equipSelecionado) return setMensagem('Selecione um equipamento.')
    if (tipo === 'SAIDA' && equipSelecionado.ativo === false) return setMensagem('Não é permitido retirar um equipamento inativo.')
    if (!quantidade || parseInt(quantidade) <= 0) return setMensagem('Quantidade deve ser maior que zero.')
    if (!usuario.trim()) return setMensagem('Informe seu nome.')
    if (!departamento) return setMensagem('Selecione o departamento.')

    setStatus('loading')
    setMensagem('')

    const { error } = await registrarMovimentacao({
      equipamento_id: equipSelecionado.id,
      tipo,
      quantidade:     parseInt(quantidade),
      usuario,
      departamento,
      observacao:     observacao.trim(),
    })

    if (error) {
      setStatus('error')
      setMensagem(error)
    } else {
      setStatus('success')
      setMensagem(
        tipo === 'ENTRADA'
          ? `Entrada de ${quantidade} un. registrada com sucesso!`
          : `Saída de ${quantidade} un. registrada com sucesso!`
      )
      setTimeout(resetForm, 3000)
    }
  }

  const qtdNum   = parseInt(quantidade) || 0
  const maxSaida = equipSelecionado?.estoque_atual || 0
  const stockOk  = tipo === 'ENTRADA' || qtdNum <= maxSaida

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 520, margin: '0 auto' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Tipo toggle */}
        <div className="tipo-toggle">
          <button
            type="button"
            className={`tipo-btn ${tipo === 'ENTRADA' ? 'active-entrada' : ''}`}
            onClick={() => trocarTipo('ENTRADA')}
          >
            ↑ Entrada
          </button>
          <button
            type="button"
            className={`tipo-btn ${tipo === 'SAIDA' ? 'active-saida' : ''}`}
            onClick={() => trocarTipo('SAIDA')}
          >
            ↓ Saída
          </button>
        </div>

        {/* Escolha um item ativo na saída; entradas mantém busca para todos os cadastros. */}
        <div className="form-group">
          <label className="form-label" htmlFor="busca-mov">Equipamento</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              id="busca-mov" className="form-control" style={{ paddingLeft: 36 }}
              placeholder={tipo === 'SAIDA' ? 'Filtrar a lista de equipamentos ativos...' : 'Buscar equipamento por nome ou código...'}
              value={busca}
              onChange={e => { setBusca(e.target.value); setEquip(null) }}
              autoComplete="off"
            />
          </div>
          {erroEquipamentos && <p role="alert" style={{ color: '#b91c1c', fontSize: 12 }}>Não foi possível consultar os equipamentos: {erroEquipamentos}</p>}
          {tipo === 'SAIDA' && <p style={{ color: '#64748b', fontSize: 12, marginTop: 6 }}>
            Selecione um equipamento ativo da planta atual. Equipamentos inativos não aparecem nesta lista.
          </p>}
          {carregandoEquipamentos ? <p role="status" style={{ fontSize: 13 }}>Carregando equipamentos...</p> :
            <div role="list" aria-label={tipo === 'SAIDA' ? 'Equipamentos ativos para saída' : 'Equipamentos para entrada'}
              className="card" style={{ maxHeight: 260, overflowY: 'auto', marginTop: 8 }}>
              {sugestoes.map(e => (
                <div role="listitem" key={e.id}>
                  <button type="button" aria-pressed={equipSelecionado?.id === e.id}
                    onClick={() => selecionarEquip(e)}
                    style={{ display: 'flex', width: '100%', textAlign: 'left', padding: '10px 12px', alignItems: 'center',
                      justifyContent: 'space-between', gap: 10, cursor: 'pointer', border: 'none',
                      borderBottom: '1px solid #f1f5f9',
                      background: equipSelecionado?.id === e.id ? '#dbeafe' : '#fff' }}>
                    <span style={{ display: 'grid', gap: 3, minWidth: 0 }}>
                      <strong style={{ fontSize: 13, color: '#0F1B3B' }}>{e.nome}</strong>
                      <span style={{ fontSize: 11, color: '#64748b' }}>{e.codigo} · {e.categoria} · Disponível: {e.estoque_atual} {e.unidade_medida || 'UN'}</span>
                    </span>
                    <Badge status={calcStatus(e.estoque_atual, e.estoque_minimo)} />
                  </button>
                </div>
              ))}
              {!sugestoes.length && <p style={{ padding: 12, color: '#64748b', fontSize: 13 }}>
                {tipo === 'SAIDA' ? 'Nenhum equipamento ativo encontrado.' : 'Nenhum equipamento encontrado.'}
              </p>}
            </div>}
        </div>

        {/* Detalhes do equipamento selecionado */}
        {equipSelecionado && (
          <div className="card fade-in" style={{ padding: 14, background: '#f8fafc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#0F1B3B' }}>{equipSelecionado.nome}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>
                  {equipSelecionado.codigo} · {equipSelecionado.categoria}
                </p>
              </div>
              <Badge status={calcStatus(equipSelecionado.estoque_atual, equipSelecionado.estoque_minimo)} />
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
              <div>
                <p style={{ margin: 0, fontSize: 10, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Estoque Atual</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F1B3B' }}>{equipSelecionado.estoque_atual}</p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 10, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Mínimo</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#64748b' }}>{equipSelecionado.estoque_minimo}</p>
              </div>
            </div>
          </div>
        )}

        {/* Quantidade */}
        <div className="form-group">
          <label className="form-label" htmlFor="quantidade">Quantidade</label>
          <input
            id="quantidade"
            type="number"
            className="form-control"
            style={{ borderColor: qtdNum > 0 && !stockOk ? '#ef4444' : undefined }}
            placeholder="0"
            min="1"
            max={tipo === 'SAIDA' ? maxSaida : undefined}
            value={quantidade}
            onChange={e => setQuantidade(e.target.value)}
          />
          {tipo === 'SAIDA' && equipSelecionado && qtdNum > maxSaida && (
            <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              <AlertOctagon size={12} /> Máximo disponível: {maxSaida} un.
            </span>
          )}
        </div>

        {/* Usuário */}
        <div className="form-group">
          <label className="form-label" htmlFor="usuario">
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <User size={12} /> Seu usuário (da conta autenticada) *
            </span>
          </label>
          <input
            id="usuario"
            type="text"
            className="form-control"
            value={usuario}
            readOnly
            aria-readonly="true"
            title="Identificado automaticamente a partir do login. Não pode ser alterado."
            style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
          />
        </div>

        {/* Departamento */}
        <div className="form-group">
          <label className="form-label" htmlFor="departamento">
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Building2 size={12} /> Departamento *
            </span>
          </label>
          <select
            id="departamento"
            className="form-control"
            value={departamento}
            onChange={e => setDepartamento(e.target.value)}
          >
            <option value="">Selecione o departamento...</option>
            {DEPARTAMENTOS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Observação */}
        <div className="form-group">
          <label className="form-label" htmlFor="observacao">
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <FileText size={12} /> Observação (opcional)
            </span>
          </label>
          <input
            id="observacao"
            type="text"
            className="form-control"
            placeholder="Ex: Nota fiscal 12345, Setor de Forno..."
            value={observacao}
            onChange={e => setObservacao(e.target.value)}
          />
        </div>

        {/* Feedback */}
        {mensagem && (
          <div className={`alert ${status === 'error' ? 'alert-error' : status === 'success' ? 'alert-success' : 'alert-warning'}`}>
            {status === 'error'   && <AlertOctagon size={16} />}
            {status === 'success' && <CheckCircle2 size={16} />}
            {mensagem}
          </div>
        )}

        {/* Botão */}
        <button
          id="btn-registrar-movimentacao"
          type="submit"
          className={`btn ${tipo === 'ENTRADA' ? 'btn-success' : 'btn-danger'}`}
          style={{ width: '100%', marginTop: 4 }}
          disabled={status === 'loading' || !equipSelecionado || (tipo === 'SAIDA' && equipSelecionado.ativo === false) || !quantidade || !usuarioAtual?.id || !usuario || !departamento || !stockOk}
        >
          {status === 'loading' ? 'Registrando...' : tipo === 'ENTRADA' ? '↑ Registrar Entrada' : '↓ Registrar Saída'}
        </button>
      </form>
    </div>
  )
}
