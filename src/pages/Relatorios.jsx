import { useState, useMemo, useRef } from 'react'
import { FileText, Download, BarChart2, Package, Clock, Users, ShieldCheck, AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react'
import jsPDF from 'jspdf'
import { RelatorioA4 } from '../components/relatorios/RelatorioA4'
import * as XLSX from 'xlsx'
import { useEquipamentos }  from '../hooks/useEquipamentos'
import { useMovimentacoes } from '../hooks/useMovimentacoes'
import { useAcessos }       from '../hooks/useAcessos'
import { useUsuario }       from '../context/UsuarioContext'
import { calcStatus, statusLabel, formatDate, formatDateShort } from '../lib/constants'
import {
  Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'

const TABS = [
  { id: 'estoque',      label: 'Estoque Atual',    icon: Package    },
  { id: 'movimentacoes',label: 'Movimentações',   icon: BarChart2  },
  { id: 'parados',      label: 'Itens Parados',    icon: Clock      },
  { id: 'insights',     label: 'Insights',          icon: Users      },
  { id: 'acessos',      label: 'Acessos',           icon: ShieldCheck },
]

const STATUS_VISUAL = {
  Crítico: { bg: '#FEE2E2', color: '#991B1B', icon: AlertOctagon },
  Atenção: { bg: '#FEF3C7', color: '#92400E', icon: AlertTriangle },
  Regular: { bg: '#DCFCE7', color: '#166534', icon: CheckCircle2 },
}
const DEPT_COLORS = ['#0F1B3B','#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#f97316','#6366f1']

export default function Relatorios() {
  const { equipamentos }  = useEquipamentos()
  const { movimentacoes, loading: loadingMov, error: erroMov, refetch: atualizarMov } = useMovimentacoes({ limit: 500 })
  const { usuario: usuarioAtual } = useUsuario()

  const [tab, setTab]               = useState('estoque')
  const [diasParado, setDiasParado] = useState(30)
  const [periodoMov, setPeriodoMov] = useState(30)
  const [periodoAcessos, setPeriodoAcessos] = useState(30)
  const [filtroDepto, setFiltroDepto] = useState('Todos')
  const [filtroSemaforo, setFiltroSemaforo] = useState('Todos')

  const { acessos } = useAcessos({ dias: periodoAcessos })

  // Estoque atual com status
  const estoqueData = useMemo(() =>
    [...equipamentos].sort((a,b) => calcStatus(a.estoque_atual,a.estoque_minimo).localeCompare(calcStatus(b.estoque_atual,b.estoque_minimo))),
    [equipamentos]
  )

  const estoqueFiltrado = useMemo(() => estoqueData.filter(e =>
    filtroSemaforo === 'Todos' || calcStatus(e.estoque_atual,e.estoque_minimo) === filtroSemaforo
  ),[estoqueData,filtroSemaforo])

  const semaforoData = useMemo(() => {
    const counts = { critico: 0, atencao: 0, regular: 0 }
    equipamentos.forEach(e => counts[calcStatus(e.estoque_atual, e.estoque_minimo)]++)
    return [
      { name: 'Crítico',  value: counts.critico  },
      { name: 'Atenção',  value: counts.atencao  },
      { name: 'Regular',  value: counts.regular  },
    ]
  }, [equipamentos])

  // Movimentações filtradas por período
  const movsData = useMemo(() => {
    const cutoff = new Date(Date.now() - periodoMov * 86400000)
    return movimentacoes.filter(m => new Date(m.data_movimentacao) >= cutoff)
  }, [movimentacoes, periodoMov])

  // Itens parados
  const paradosData = useMemo(() => {
    const cutoff = new Date(Date.now() - diasParado * 86400000)
    const idsAtivos = new Set(
      movimentacoes.filter(m => new Date(m.data_movimentacao) >= cutoff).map(m => m.equipamento_id)
    )
    return equipamentos.filter(e => !idsAtivos.has(e.id))
  }, [equipamentos, movimentacoes, diasParado])

  // Insights por departamento
  const deptoData = useMemo(() => {
    const map = {}
    movsData.filter(m => m.tipo === 'SAIDA').forEach(m => {
      const d = m.departamento || 'Desconhecido'
      if (!map[d]) map[d] = { depto: d, saidas: 0, equipamentos: new Set() }
      map[d].saidas += m.quantidade
      map[d].equipamentos.add(m.equipamento_id)
    })
    return Object.values(map).map(d => ({ ...d, equipamentos: d.equipamentos.size })).sort((a,b) => b.saidas - a.saidas)
  }, [movsData])

  // Insights por usuário
  const usuarioData = useMemo(() => {
    const map = {}
    movsData.filter(m => m.tipo === 'SAIDA').forEach(m => {
      const u = m.usuario || 'Desconhecido'
      if (!map[u]) map[u] = { usuario: u, departamento: m.departamento, saidas: 0 }
      map[u].saidas += m.quantidade
    })
    return Object.values(map).sort((a,b) => b.saidas - a.saidas).slice(0, 10)
  }, [movsData])

  // Acessos agrupados por departamento (para gráfico)
  const acessosPorDepto = useMemo(() => {
    const map = {}
    acessos.forEach(a => {
      const d = a.departamento || 'Desconhecido'
      if (!map[d]) map[d] = { depto: d, total: 0, usuarios: new Set() }
      map[d].total++
      map[d].usuarios.add(a.nome)
    })
    return Object.values(map)
      .map(d => ({ ...d, usuarios: d.usuarios.size }))
      .sort((a,b) => b.total - a.total)
  }, [acessos])

  const reportRef = useRef(null)
  const [exportandoPDF, setExportandoPDF] = useState(false)
  const [erroPDF, setErroPDF] = useState('')
  const relatorio = useMemo(() => {
    if (tab === 'estoque') return {
      titulo: 'Relatório de Estoque Atual',
      resumo: `Filtro: ${filtroSemaforo === 'Todos' ? 'Todos' : statusLabel(filtroSemaforo)} · ${estoqueFiltrado.length} itens`,
      tabelas: [{ titulo: 'Equipamentos', colunas: ['Código', 'Nome', 'Categoria', 'Atual', 'Mínimo', 'Status'],
        linhas: estoqueFiltrado.map(e => [e.codigo, e.nome, e.categoria, e.estoque_atual, e.estoque_minimo, statusLabel(calcStatus(e.estoque_atual, e.estoque_minimo))]) }],
    }
    if (tab === 'movimentacoes') return {
      titulo: 'Relatório de Movimentações', resumo: `Últimos ${periodoMov} dias`,
      tabelas: [{ titulo: 'Movimentações', colunas: ['Data', 'Equipamento', 'Tipo', 'Qtd', 'Usuário', 'Departamento', 'Observação'],
        linhas: movsData.map(m => [formatDate(m.data_movimentacao), m.equipamento?.nome || '—', m.tipo, m.quantidade, m.usuario, m.departamento, m.observacao]) }],
    }
    if (tab === 'parados') return {
      titulo: 'Relatório de Itens Parados', resumo: `Sem movimentação há ${diasParado} dias ou mais`,
      tabelas: [{ titulo: 'Equipamentos', colunas: ['Código', 'Nome', 'Categoria', 'Atual'],
        linhas: paradosData.map(e => [e.codigo, e.nome, e.categoria, e.estoque_atual]) }],
    }
    if (tab === 'insights') return {
      titulo: 'Insights de Retiradas', resumo: `Últimos ${periodoMov} dias`,
      tabelas: [
        { titulo: 'Departamentos', colunas: ['Departamento', 'Retiradas', 'Equipamentos distintos'], linhas: deptoData.map(d => [d.depto, d.saidas, d.equipamentos]) },
        { titulo: 'Top usuários', colunas: ['Usuário', 'Departamento', 'Retiradas'], linhas: usuarioData.map(u => [u.usuario, u.departamento, u.saidas]) },
      ],
    }
    return {
      titulo: 'Relatório de Acessos', resumo: `Últimos ${periodoAcessos} dias`,
      tabelas: [{ titulo: 'Histórico de acessos', colunas: ['Nome', 'Departamento', 'Data / Hora'],
        linhas: acessos.map(a => [a.nome, a.departamento, formatDate(a.acessado_em)]) }],
    }
  }, [tab, filtroSemaforo, estoqueFiltrado, periodoMov, movsData, diasParado, paradosData, deptoData, usuarioData, periodoAcessos, acessos])

  const exportPDF = async () => {
    setExportandoPDF(true)
    setErroPDF('')
    try {
      const { default: html2canvas } = await import('html2canvas')
      await document.fonts.ready
      const canvas = await html2canvas(reportRef.current, {
        scale: 1.5, backgroundColor: '#ffffff',
        onclone(clone) {
          const page = clone.querySelector('.report-print-page')
          page.style.setProperty('--report-scale', '1')
          page.style.left = '0'
        },
      })
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const ratio = Math.min(190 / canvas.width, 277 / canvas.height)
      const width = canvas.width * ratio
      doc.addImage(canvas.toDataURL('image/png'), 'PNG', (210 - width) / 2, 10, width, canvas.height * ratio)
      doc.save(`Carmelo_Fior_TI_${tab}_${new Date().toISOString().slice(0,10)}.pdf`)
    } catch (error) {
      console.error('[Relatório] Falha ao exportar PDF:', error)
      setErroPDF('Não foi possível gerar o PDF. Tente novamente ou use Ctrl+P.')
    } finally {
      setExportandoPDF(false)
    }
  }

  // =================== EXPORT EXCEL ===================
  const exportExcel = () => {
    const wb = XLSX.utils.book_new()

    // Aba Estoque
    XLSX.utils.book_append_sheet(wb,
      XLSX.utils.json_to_sheet(estoqueFiltrado.map(e => ({
        'Código':         e.codigo,
        'Nome':           e.nome,
        'Categoria':      e.categoria,
        'Descrição':      e.descricao,
        'Estoque Atual':  e.estoque_atual,
        'Estoque Mínimo': e.estoque_minimo,
        'Status':         statusLabel(calcStatus(e.estoque_atual, e.estoque_minimo)),
      }))),
      'Estoque Atual'
    )

    if (tab === 'estoque' && filtroSemaforo !== 'Todos') {
      XLSX.writeFile(wb, `Carmelo_Fior_TI_${filtroSemaforo}_${new Date().toISOString().slice(0,10)}.xlsx`)
      return
    }

    // Aba Movimentações
    XLSX.utils.book_append_sheet(wb,
      XLSX.utils.json_to_sheet(movimentacoes.map(m => ({
        'Data':           formatDate(m.data_movimentacao),
        'Equipamento':    m.equipamento?.nome || '—',
        'Código':         m.equipamento?.codigo || '—',
        'Tipo':           m.tipo,
        'Quantidade':     m.quantidade,
        'Usuário':        m.usuario,
        'Departamento':   m.departamento,
        'Observação':     m.observacao,
      }))),
      'Movimentações'
    )

    // Aba Insights Departamento
    XLSX.utils.book_append_sheet(wb,
      XLSX.utils.json_to_sheet(deptoData.map(d => ({
        'Departamento':           d.depto,
        'Total Retiradas':        d.saidas,
        'Equipamentos Distintos': d.equipamentos,
      }))),
      'Insights Departamento'
    )

    // Aba Top Usuários
    XLSX.utils.book_append_sheet(wb,
      XLSX.utils.json_to_sheet(usuarioData.map(u => ({
        'Usuário':       u.usuario,
        'Departamento':  u.departamento,
        'Total Retiradas': u.saidas,
      }))),
      'Top Usuários'
    )

    XLSX.writeFile(wb, `Carmelo_Fior_TI_${new Date().toISOString().slice(0,10)}.xlsx`)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {erroMov && <div role="alert" className="alert alert-error" style={{margin: '12px 16px'}}>{erroMov} <button type="button" className="btn btn-outline" onClick={atualizarMov}>Recarregar movimentações</button></div>}
      <RelatorioA4 {...relatorio} reportRef={reportRef} />

      {/* Tabs */}
      <div style={{ padding: '8px 16px', background: 'white', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: 6, overflowX: 'auto' }}>
        {TABS.filter(t => t.id !== 'acessos' || usuarioAtual?.nome?.startsWith('ti.')).map(t => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              className={`chip ${tab === t.id ? 'active' : ''}`}
              style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}
              onClick={() => setTab(t.id)}
            >
              <Icon size={12} /> {t.label}
            </button>
          )
        })}
      </div>

      {tab === 'estoque' && <div style={{padding:'10px 16px',background:'#fff',display:'flex',gap:10,alignItems:'center'}}>
        <label htmlFor="filtro-semaforo" style={{fontSize:13,fontWeight:700}}>Filtrar semáforo:</label>
        <select id="filtro-semaforo" className="form-control" style={{maxWidth:200}} value={filtroSemaforo} onChange={e=>setFiltroSemaforo(e.target.value)}>
          <option value="Todos">Todos</option><option value="critico">Crítico</option><option value="atencao">Atenção</option><option value="regular">Regular</option>
        </select>
      </div>}
      {/* Export buttons */}
      <div style={{ padding: '10px 16px', display: 'flex', gap: 8, background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
        <button className="btn btn-danger" style={{ flex: 1, fontSize: 12, padding: '10px' }} onClick={exportPDF} disabled={exportandoPDF}>
          <Download size={14} /> {exportandoPDF ? 'Gerando PDF…' : 'Exportar PDF'}
        </button>
        <button className="btn btn-success" style={{ flex: 1, fontSize: 12, padding: '10px' }} onClick={exportExcel}>
          <Download size={14} /> Exportar Excel
        </button>
      </div>

      {erroPDF && <p role="alert" style={{ padding: '0 16px', color: '#991b1b' }}>{erroPDF}</p>}
      <p style={{ padding: '0 16px', margin: '8px 0', fontSize: 11, color: '#64748b' }}>
        PDF e Excel respeitam o filtro de semáforo. Se selecionar Crítico, exportam somente equipamentos críticos. O PDF usa folha A4.
      </p>
      {/* Conteúdo */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* ===== ESTOQUE ATUAL ===== */}
        {tab === 'estoque' && (
          <>
            <section className="card" style={{ padding: 16 }} aria-labelledby="relatorio-semaforo">
              <h3 id="relatorio-semaforo" style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, color: '#0F1B3B' }}>
                Semáforo do Estoque
              </h3>
              <div className="relatorio-semaforo" role="list" aria-label="Quantidade de equipamentos por status">
                {semaforoData.map(({ name, value }) => {
                  const { bg, color, icon: Icon } = STATUS_VISUAL[name]
                  return (
                    <div className="semaforo-item relatorio-semaforo-status" role="listitem" key={name} style={{ background: bg, color }}>
                      <Icon size={16} aria-hidden="true" />
                      <span className="semaforo-count">{value}</span>
                      <span className="semaforo-label">{name}</span>
                      <span className="semaforo-sub">{value === 1 ? 'item' : 'itens'}</span>
                    </div>
                  )
                })}
              </div>
            </section>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Código</th><th>Nome</th><th>Categoria</th><th>Atual</th><th>Mín</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {estoqueFiltrado.map(e => {
                      const st = calcStatus(e.estoque_atual, e.estoque_minimo)
                      return (
                        <tr key={e.id}>
                          <td><code style={{ fontSize: 11 }}>{e.codigo}</code></td>
                          <td style={{ fontWeight: 600 }}>{e.nome}</td>
                          <td>{e.categoria}</td>
                          <td style={{ fontWeight: 700 }}>{e.estoque_atual}</td>
                          <td style={{ color: '#94a3b8' }}>{e.estoque_minimo}</td>
                          <td>
                            <span style={{
                              fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                              background: st === 'critico' ? '#FEE2E2' : st === 'atencao' ? '#FEF3C7' : '#DCFCE7',
                              color:      st === 'critico' ? '#991B1B' : st === 'atencao' ? '#92400E' : '#166534',
                            }}>
                              {statusLabel(st)}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ===== MOVIMENTAÇÕES ===== */}
        {tab === 'movimentacoes' && (
          <>
            <div style={{ display: 'flex', gap: 6 }}>
              {[7, 15, 30, 90].map(d => (
                <button key={d} className={`chip ${periodoMov === d ? 'active' : ''}`} style={{ fontSize: 11 }} onClick={() => setPeriodoMov(d)}>
                  {d}d
                </button>
              ))}
            </div>
            <div className="card" style={{ padding: '12px', overflow: 'hidden' }}>
              <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 700, color: '#64748b' }}>
                {loadingMov ? 'Carregando movimentações...' : erroMov ? 'Falha ao carregar movimentações' : `${movsData.length} movimentações nos últimos ${periodoMov} dias`}
              </p>
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Data</th><th>Equipamento</th><th>Tipo</th><th>Qtd</th><th>Usuário</th><th>Depto</th><th>Observação</th></tr>
                  </thead>
                  <tbody>
                    {movsData.map(m => (
                      <tr key={m.id}>
                        <td style={{ fontSize: 11, whiteSpace: 'nowrap' }}>{formatDateShort(m.data_movimentacao)}</td>
                        <td style={{ fontSize: 12, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {m.equipamento?.nome || '—'}
                        </td>
                        <td>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 999,
                            background: m.tipo === 'ENTRADA' ? '#DCFCE7' : '#FEE2E2',
                            color:      m.tipo === 'ENTRADA' ? '#166534' : '#991B1B',
                          }}>
                            {m.tipo}
                          </span>
                        </td>
                        <td style={{ fontWeight: 700 }}>{m.quantidade}</td>
                        <td style={{ fontSize: 12 }}>{m.usuario}</td>
                        <td style={{ fontSize: 11, color: '#64748b' }}>{m.departamento || '—'}</td>
                        <td style={{ fontSize: 12, minWidth: 180, maxWidth: 320, whiteSpace: 'normal', overflowWrap: 'anywhere', color: m.observacao ? '#334155' : '#94a3b8' }}>
                          {m.observacao?.trim() || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ===== ITENS PARADOS ===== */}
        {tab === 'parados' && (
          <>
            <div style={{ display: 'flex', gap: 6 }}>
              {[30, 60, 90].map(d => (
                <button key={d} className={`chip ${diasParado === d ? 'active' : ''}`} style={{ fontSize: 11 }} onClick={() => setDiasParado(d)}>
                  +{d} dias
                </button>
              ))}
            </div>
            <div className="alert alert-warning">
              <Clock size={16} />
              <span>{paradosData.length} equipamentos sem movimentação há mais de {diasParado} dias.</span>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Código</th><th>Nome</th><th>Categoria</th><th>Estoque</th></tr>
                  </thead>
                  <tbody>
                    {paradosData.map(e => (
                      <tr key={e.id}>
                        <td><code style={{ fontSize: 11 }}>{e.codigo}</code></td>
                        <td style={{ fontWeight: 600 }}>{e.nome}</td>
                        <td>{e.categoria}</td>
                        <td style={{ fontWeight: 700 }}>{e.estoque_atual}</td>
                      </tr>
                    ))}
                    {paradosData.length === 0 && (
                      <tr><td colSpan={4} style={{ textAlign: 'center', color: '#94a3b8', padding: 24 }}>
                        Nenhum item parado neste período.
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ===== INSIGHTS ===== */}
        {tab === 'insights' && (
          <>
            <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
              {[7, 15, 30, 90].map(d => (
                <button key={d} className={`chip ${periodoMov === d ? 'active' : ''}`} style={{ fontSize: 11 }} onClick={() => setPeriodoMov(d)}>
                  {d}d
                </button>
              ))}
            </div>

            {/* Gráfico por departamento */}
            {deptoData.length > 0 && (
              <div className="card" style={{ padding: 16 }}>
                <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 800, color: '#0F1B3B' }}>
                  Saídas por Departamento
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={deptoData} layout="vertical" barSize={16}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'Montserrat' }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="depto" type="category" tick={{ fontSize: 10, fontFamily: 'Montserrat' }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip formatter={(v) => [v, 'Retiradas']} />
                    <Bar dataKey="saidas" radius={[0, 4, 4, 0]}>
                      {deptoData.map((_, i) => <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Top usuários */}
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 800, color: '#0F1B3B' }}>
                Top Usuários por Retiradas
              </h3>
              {usuarioData.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center' }}>Sem dados no período</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {usuarioData.map((u, i) => (
                    <div key={u.usuario} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{
                        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                        background: DEPT_COLORS[i % DEPT_COLORS.length],
                        color: 'white', fontSize: 11, fontWeight: 800,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {u.usuario.charAt(0).toUpperCase()}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.usuario}</p>
                        <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>{u.departamento}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, fontSize: 16, color: '#0F1B3B' }}>{u.saidas}</span>
                        <span style={{ fontSize: 10, color: '#94a3b8', display: 'block' }}>un.</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tabela departamento */}
            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>#</th><th>Departamento</th><th>Retiradas</th><th>Equip. Distintos</th></tr>
                  </thead>
                  <tbody>
                    {deptoData.map((d, i) => (
                      <tr key={d.depto}>
                        <td style={{ color: '#94a3b8', fontWeight: 700 }}>#{i+1}</td>
                        <td style={{ fontWeight: 700 }}>{d.depto}</td>
                        <td style={{ fontWeight: 800, color: '#dc2626' }}>{d.saidas}</td>
                        <td>{d.equipamentos}</td>
                      </tr>
                    ))}
                    {deptoData.length === 0 && (
                      <tr><td colSpan={4} style={{ textAlign: 'center', color: '#94a3b8', padding: 24 }}>
                        Sem dados no período selecionado.
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ===== ACESSOS ===== */}
        {tab === 'acessos' && (
          <>
            {/* Card: usuário atual da sessão */}
            {usuarioAtual && (
              <div className="card" style={{
                padding: 16,
                background: 'linear-gradient(135deg, #0F1B3B, #1a2d5a)',
                color: 'white',
                display: 'flex', alignItems: 'center', gap: 14,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 800,
                }}>
                  {usuarioAtual.nome.trim().split(' ').map(p => p[0]).slice(0,2).join('').toUpperCase()}
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{usuarioAtual.nome}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: 'rgba(255,255,255,0.60)' }}>
                    {usuarioAtual.departamento} — sessão ativa
                  </p>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.40)', fontWeight: 700 }}>
                    TOTAL DE ACESSOS
                  </p>
                  <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#60a5fa' }}>
                    {acessos.length}
                  </p>
                </div>
              </div>
            )}

            {/* Filtro de período */}
            <div style={{ display: 'flex', gap: 6 }}>
              {[7, 15, 30, 90].map(d => (
                <button
                  key={d}
                  className={`chip ${periodoAcessos === d ? 'active' : ''}`}
                  style={{ fontSize: 11 }}
                  onClick={() => setPeriodoAcessos(d)}
                >
                  {d}d
                </button>
              ))}
            </div>

            {/* Gráfico por departamento */}
            {acessosPorDepto.length > 0 && (
              <div className="card" style={{ padding: 16 }}>
                <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 800, color: '#0F1B3B' }}>
                  Acessos por Departamento — últimos {periodoAcessos} dias
                </h3>
                <ResponsiveContainer width="100%" height={Math.max(160, acessosPorDepto.length * 36)}>
                  <BarChart data={acessosPorDepto} layout="vertical" barSize={16}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fontFamily: 'Montserrat' }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="depto" type="category" tick={{ fontSize: 10, fontFamily: 'Montserrat' }} axisLine={false} tickLine={false} width={90} />
                    <Tooltip formatter={(v, n) => [v, n === 'total' ? 'Acessos' : 'Usuários Únicos']} />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                      {acessosPorDepto.map((_, i) => (
                        <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Tabela de acessos recentes */}
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: '#0F1B3B' }}>
                  Histórico de Acessos
                </h3>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Departamento</th>
                      <th>Data / Hora</th>
                    </tr>
                  </thead>
                  <tbody>
                    {acessos.map(a => (
                      <tr key={a.id}>
                        <td style={{ fontWeight: 700 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{
                              width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                              background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)',
                              color: 'white', fontSize: 10, fontWeight: 800,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              {a.nome.trim().split(' ').map(p => p[0]).slice(0,2).join('').toUpperCase()}
                            </span>
                            {a.nome}
                          </div>
                        </td>
                        <td>
                          <span style={{
                            fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                            background: '#EFF6FF', color: '#1d4ed8',
                          }}>
                            {a.departamento}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: '#64748b', whiteSpace: 'nowrap' }}>
                          {formatDate(a.acessado_em)}
                        </td>
                      </tr>
                    ))}
                    {acessos.length === 0 && (
                      <tr>
                        <td colSpan={3} style={{ textAlign: 'center', color: '#94a3b8', padding: 24 }}>
                          Nenhum acesso registrado neste período.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
