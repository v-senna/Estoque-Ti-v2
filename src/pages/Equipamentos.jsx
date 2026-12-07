import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Upload, X, Filter, ScanLine } from 'lucide-react'
import { useEquipamentos } from '../hooks/useEquipamentos'
import { EquipamentoCard } from '../components/equipamentos/EquipamentoCard'
import { UploadPlanilha }  from '../components/equipamentos/UploadPlanilha'
import { Modal }           from '../components/ui/Modal'
import { calcStatus, CATEGORIAS } from '../lib/constants'

export default function Equipamentos() {
  const navigate = useNavigate()
  const { equipamentos, loading, error, upsertEquipamentos } = useEquipamentos()

  const [busca, setBusca]             = useState('')
  const [catFiltro, setCatFiltro]     = useState('Todas')
  const [statusFiltro, setStatusFiltro] = useState('Todos')
  const [ativoFiltro, setAtivoFiltro] = useState('Todos')
  const [modalUpload, setModalUpload] = useState(false)
  const [showFiltros, setShowFiltros] = useState(false)

  const categorias = ['Todas', ...CATEGORIAS]
  const statusOpts = ['Todos', 'Crítico', 'Atenção', 'Regular']

  const statusMap = { 'Crítico': 'critico', 'Atenção': 'atencao', 'Regular': 'regular' }

  const filtered = useMemo(() => {
    return equipamentos.filter(e => {
      const matchBusca  = !busca || e.nome.toLowerCase().includes(busca.toLowerCase()) || e.codigo.toLowerCase().includes(busca.toLowerCase())
      const matchCat    = catFiltro === 'Todas' || e.categoria === catFiltro
      const matchStatus = statusFiltro === 'Todos' || calcStatus(e.estoque_atual, e.estoque_minimo) === statusMap[statusFiltro]
      const matchAtivo = ativoFiltro === 'Todos' || (ativoFiltro === 'Ativos' ? e.ativo !== false : e.ativo === false)
      return matchBusca && matchCat && matchStatus && matchAtivo
    })
  }, [equipamentos, busca, catFiltro, statusFiltro, ativoFiltro])

  const handleImport = async (rows) => {
    const { error } = await upsertEquipamentos(rows)
    return { error: error?.message || null }
  }

  if (loading) {
    return (
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 76 }} />)}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {error && <div role="alert" className="alert alert-error">Não foi possível carregar o estoque: {error}</div>}
      {/* Toolbar */}
      <div style={{ padding: '12px 16px', background: 'white', borderBottom: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Busca */}
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            id="busca-equipamento"
            className="form-control"
            style={{ paddingLeft: 36 }}
            placeholder="Buscar por nome ou código..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
          {busca && (
            <button onClick={() => setBusca('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* Ações */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" style={{ flex: 1, fontSize: 12 }} onClick={() => navigate('/leitor-qr')}>
            <ScanLine size={14} /> Ler QR Code
          </button>
          <button className="btn btn-ghost" style={{ flex: 1, fontSize: 12 }} onClick={() => setShowFiltros(!showFiltros)}>
            <Filter size={14} /> Filtros
          </button>
          <button className="btn btn-primary" style={{ flex: 2, fontSize: 12 }} onClick={() => setModalUpload(true)}>
            <Upload size={14} /> Importar Planilha
          </button>
        </div>

        {/* Filtros expandidos */}
        {showFiltros && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
              {categorias.map(c => (
                <button key={c} className={`chip ${catFiltro === c ? 'active' : ''}`} onClick={() => setCatFiltro(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems:'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Cadastro:</span>
              {['Todos','Ativos','Inativos'].map(item => (
                <button key={item} className={`chip ${ativoFiltro === item ? 'active' : ''}`}
                  type="button" aria-pressed={ativoFiltro === item}
                  onClick={() => setAtivoFiltro(item)}>{item}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {statusOpts.map(s => (
                <button key={s} className={`chip ${statusFiltro === s ? 'active' : ''}`} style={{ fontSize: 11 }} onClick={() => setStatusFiltro(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contagem */}
      <div style={{ padding: '8px 16px', fontSize: 12, fontWeight: 600, color: '#94a3b8' }}>
        {filtered.length} {filtered.length === 1 ? 'item' : 'itens'} encontrados
      </div>

      {/* Lista */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: '#94a3b8' }}>
            <Search size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p style={{ fontWeight: 700 }}>Nenhum equipamento encontrado</p>
            <p style={{ fontSize: 13 }}>Tente ajustar os filtros ou importar uma planilha</p>
          </div>
        ) : (
          filtered.map(e => <EquipamentoCard key={e.id} equipamento={e} onClick={()=>navigate('/cadastro?editar='+encodeURIComponent(e.id))} />)
        )}
      </div>

      {/* Modal Upload */}
      <Modal open={modalUpload} onClose={() => setModalUpload(false)} title="Importar Planilha">
        <UploadPlanilha onImport={handleImport} />
      </Modal>
    </div>
  )
}
