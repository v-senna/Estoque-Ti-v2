import { useState, useMemo } from 'react'
import {
  AlertOctagon, AlertTriangle, CheckCircle2,
  TrendingUp, TrendingDown, Clock, RefreshCw,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useEquipamentos }  from '../hooks/useEquipamentos'
import { useMovimentacoes } from '../hooks/useMovimentacoes'
import { calcStatus, formatDate, DEMO_EQUIPAMENTOS } from '../lib/constants'

const PERIODOS = [
  { label: 'Hoje',    days: 1   },
  { label: 'Semana',  days: 7   },
  { label: 'Mês',     days: 30  },
  { label: 'Ano',     days: 365 },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p style={{ fontWeight: 700, marginBottom: 6, color: '#0F1B3B' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ margin: '2px 0', color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { equipamentos, loading: loadingEq, refetch } = useEquipamentos()
  const { movimentacoes, loading: loadingMov, error: erroMov, refetch: atualizarMov } = useMovimentacoes({ limit: 200 })

  const [filtroStatus, setFiltroStatus]  = useState(null)  // null | 'critico' | 'atencao' | 'regular'
  const [periodoIdx, setPeriodoIdx]      = useState(1)     // Semana por padrão

  // Contagem semáforo
  const semaforo = useMemo(() => {
    const counts = { critico: 0, atencao: 0, regular: 0 }
    equipamentos.forEach(e => { counts[calcStatus(e.estoque_atual, e.estoque_minimo)]++ })
    return counts
  }, [equipamentos])

  // Top equipamentos retirados no período
  const topRetirados = useMemo(() => {
    const cutoff = new Date(Date.now() - PERIODOS[periodoIdx].days * 86400000)
    const map = {}
    movimentacoes
      .filter(m => m.tipo === 'SAIDA' && new Date(m.data_movimentacao) >= cutoff)
      .forEach(m => {
        const id = m.equipamento_id
        if (!map[id]) map[id] = {
          id,
          nome: m.equipamento?.nome || '—',
          codigo: m.equipamento?.codigo || '—',
          total: 0,
        }
        map[id].total += m.quantidade
      })
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5)
  }, [movimentacoes, periodoIdx])

  // Gráfico entradas vs saídas — últimos 7 dias
  const chartData = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d    = new Date()
      d.setDate(d.getDate() - i)
      d.setHours(0,0,0,0)
      const nextD = new Date(d)
      nextD.setDate(nextD.getDate() + 1)
      const label = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
      const mvsDay = movimentacoes.filter(m => {
        const dt = new Date(m.data_movimentacao)
        return dt >= d && dt < nextD
      })
      days.push({
        name:    label,
        Entradas: mvsDay.filter(m => m.tipo === 'ENTRADA').reduce((s, m) => s + m.quantidade, 0),
        Saídas:   mvsDay.filter(m => m.tipo === 'SAIDA')  .reduce((s, m) => s + m.quantidade, 0),
      })
    }
    return days
  }, [movimentacoes])

  const ultimasMovs = movimentacoes.slice(0, 8)

  if (loadingEq) {
    return (
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80 }} />)}
      </div>
    )
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {erroMov && <div role="alert" className="alert alert-error">Não foi possível carregar todo o histórico: {erroMov} <button type="button" className="btn btn-outline" onClick={atualizarMov}>Tentar novamente</button></div>}

      {/* Semáforo */}
      <div className="semaforo-card fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F1B3B' }}>
            Semáforo do Estoque
          </h2>
          <button onClick={() => { refetch(); atualizarMov() }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="semaforo-grid">
          {[
            { key: 'critico', label: 'Críticos', icon: AlertOctagon,  bg: '#FEE2E2', color: '#991B1B' },
            { key: 'atencao', label: 'Atenção',  icon: AlertTriangle, bg: '#FEF3C7', color: '#92400E' },
            { key: 'regular', label: 'Regulares',icon: CheckCircle2,  bg: '#DCFCE7', color: '#166534' },
          ].map(({ key, label, icon: Icon, bg, color }) => (
            <div
              key={key}
              className="semaforo-item"
              style={{
                background: filtroStatus === key ? color : bg,
                outline: filtroStatus === key ? `2px solid ${color}` : 'none',
              }}
              onClick={() => setFiltroStatus(prev => prev === key ? null : key)}
            >
              <Icon size={16} color={filtroStatus === key ? 'white' : color} />
              <span className="semaforo-count" style={{ color: filtroStatus === key ? 'white' : color }}>
                {semaforo[key]}
              </span>
              <span className="semaforo-label" style={{ color: filtroStatus === key ? 'white' : color }}>
                {label}
              </span>
              <span className="semaforo-sub" style={{ color: filtroStatus === key ? 'rgba(255,255,255,0.8)' : color }}>
                Itens
              </span>
            </div>
          ))}
        </div>

        {filtroStatus && (
          <button
            onClick={() => setFiltroStatus(null)}
            style={{ marginTop: 12, width: '100%', fontSize: 12, fontWeight: 600, color: '#64748b', background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '8px', cursor: 'pointer' }}
          >
            Limpar filtro
          </button>
        )}
      </div>

      {/* Top Retirados */}
      <div className="card fade-in" style={{ padding: 16 }}>
        <div className="dashboard-period-header" style={{ marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F1B3B' }}>
            Top Retirados
          </h2>
          <div className="dashboard-period-buttons">
            {PERIODOS.map((p, i) => (
              <button
                key={i}
                className={`chip ${periodoIdx === i ? 'active' : ''}`}
                style={{ fontSize: 10, padding: '4px 10px' }}
                onClick={() => setPeriodoIdx(i)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {topRetirados.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: 13, fontWeight: 500, textAlign: 'center', padding: '20px 0' }}>
            Sem saídas no período
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topRetirados.map((item, i) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: i === 0 ? '#0F1B3B' : '#f1f5f9',
                  color: i === 0 ? 'white' : '#64748b',
                  fontSize: 11, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {i + 1}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.nome}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>{item.codigo}</p>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <span style={{ fontWeight: 800, fontSize: 16, color: '#dc2626' }}>{item.total}</span>
                  <span style={{ fontSize: 10, color: '#94a3b8', display: 'block' }}>un. retiradas</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Gráfico */}
      <div className="card fade-in" style={{ padding: 16 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, color: '#0F1B3B' }}>
          Entradas vs. Saídas (7 dias)
        </h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barGap={2} barSize={14}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fontFamily: 'Montserrat', fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fontFamily: 'Montserrat', fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Entradas" fill="#16a34a" radius={[4,4,0,0]} />
            <Bar dataKey="Saídas"   fill="#dc2626" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Últimas Movimentações */}
      <div className="card fade-in" style={{ overflow: 'hidden', marginBottom: 8 }}>
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #f1f5f9' }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F1B3B' }}>
            Últimas Movimentações
          </h2>
        </div>
        {loadingMov ? (
          <div style={{ padding: 16 }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 36, marginBottom: 8 }} />)}
          </div>
        ) : ultimasMovs.length === 0 ? (
          <p style={{ textAlign: 'center', padding: 24, color: '#94a3b8', fontSize: 13 }}>
            {erroMov ? 'Histórico indisponível. Confira o aviso acima.' : 'Nenhuma movimentação registrada ainda.'}
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Equipamento</th>
                  <th>Tipo</th>
                  <th>Qtd</th>
                  <th>Usuário</th>
                  <th>Depto</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {ultimasMovs.map(m => (
                  <tr key={m.id}>
                    <td style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.equipamento?.nome || m.equipamento_id}
                    </td>
                    <td>
                      <span style={{
                        fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999,
                        background: m.tipo === 'ENTRADA' ? '#DCFCE7' : '#FEE2E2',
                        color:      m.tipo === 'ENTRADA' ? '#166534' : '#991B1B',
                      }}>
                        {m.tipo === 'ENTRADA' ? '↑ ENT' : '↓ SAÍ'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{m.quantidade}</td>
                    <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{m.usuario}</td>
                    <td style={{ fontSize: 12, color: '#64748b', whiteSpace: 'nowrap' }}>{m.departamento}</td>
                    <td style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>{formatDate(m.data_movimentacao)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
