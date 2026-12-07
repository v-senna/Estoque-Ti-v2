import { Package, Laptop, Monitor, Cpu, Zap, Wifi, Printer, Server } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { calcStatus } from '../../lib/constants'

const categoryIcons = {
  'Notebook':   Laptop,
  'Desktop':    Cpu,
  'Monitor':    Monitor,
  'Periférico': Package,
  'Nobreak':    Zap,
  'Rede':       Wifi,
  'Impressora': Printer,
  'Servidor':   Server,
}

export function EquipamentoCard({ equipamento, onClick }) {
  const { codigo, nome, categoria, estoque_atual, estoque_minimo, ativo, unidade_medida } = equipamento
  const status = calcStatus(estoque_atual, estoque_minimo)
  const Icon = categoryIcons[categoria] || Package

  return (
    <div className="equip-card fade-in" onClick={onClick} role="button" tabIndex={0}
      aria-label={`Editar equipamento ${nome}`}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}>
      <div className={`equip-icon ${status === 'critico' ? 'style-critico' : status === 'atencao' ? 'style-atencao' : ''}`}
        style={
          status === 'critico' ? { background: '#FEE2E2', color: '#991B1B' } :
          status === 'atencao' ? { background: '#FEF3C7', color: '#92400E' } :
          {}
        }
      >
        {equipamento.foto_data_url || equipamento.foto_url ? <img src={equipamento.foto_data_url || equipamento.foto_url} alt={nome} style={{width:44,height:44,objectFit:'cover',borderRadius:10}}/> : <Icon size={20} />}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 700,
          fontSize: 14,
          color: '#0f172a',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {nome}
        </div>
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 2 }}>
          CD: {codigo} · {categoria} · {ativo === false ? 'Inativo' : 'Ativo'}
        </div>
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>
            {estoque_atual} {unidade_medida || 'UN'}
          </span>
          <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>
            mín: {estoque_minimo}
          </span>
        </div>
      </div>

      <Badge status={status} />
    </div>
  )
}
