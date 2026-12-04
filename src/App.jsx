import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import ScannerModal from './components/ScannerModal.jsx'
import {
  LayoutDashboard, Monitor, ArrowLeftRight, BarChart3, Users, Settings,
  Search, Bell, Plus, ChevronDown, Laptop, Keyboard, Mouse, Headphones,
  Printer, ScanLine, QrCode, Package, TrendingUp, AlertTriangle, CheckCircle2,
  Menu, X, Download, SlidersHorizontal, Eye, MoreHorizontal, Camera, Clock3,
  Building2, ShieldCheck, Sparkles
} from 'lucide-react'

const initialItems = [
  { id: 1, qrCodeId: '11111111-1111-4111-8111-111111111001', code: 'TI-001', name: 'Notebook Dell Latitude 5440', category: 'Computadores', plant: 'Matriz', qty: 18, min: 5, status: 'Ativo', image: 'laptop' },
  { id: 2, qrCodeId: '22222222-2222-4222-8222-222222222002', code: 'TI-002', name: 'Monitor Dell 24” P2422H', category: 'Monitores', plant: 'Matriz', qty: 26, min: 8, status: 'Ativo', image: 'monitor' },
  { id: 3, qrCodeId: '33333333-3333-4333-8333-333333333003', code: 'TI-003', name: 'Teclado USB ABNT2', category: 'Periféricos', plant: 'Serra Azul', qty: 4, min: 10, status: 'Ativo', image: 'keyboard' },
  { id: 4, qrCodeId: '44444444-4444-4444-8444-444444444004', code: 'TI-004', name: 'Mouse óptico USB', category: 'Periféricos', plant: 'Piso Forte', qty: 32, min: 10, status: 'Ativo', image: 'mouse' },
  { id: 5, qrCodeId: '55555555-5555-4555-8555-555555555005', code: 'TI-005', name: 'Headset USB', category: 'Áudio', plant: 'Matriz', qty: 0, min: 4, status: 'Inativo', image: 'headphones' },
  { id: 6, qrCodeId: '66666666-6666-4666-8666-666666666006', code: 'TI-006', name: 'Impressora térmica Zebra', category: 'Impressoras', plant: 'SC2', qty: 3, min: 2, status: 'Ativo', image: 'printer' },
]
const movements = [
  { id: 'MOV-1048', item: 'Notebook Dell Latitude 5440', type: 'Entrada', qty: 5, user: 'ti.vinicius', plant: 'Matriz', date: '04/12/2026', note: 'Reposição de estoque' },
  { id: 'MOV-1047', item: 'Teclado USB ABNT2', type: 'Saída', qty: 2, user: 'ti.alex', plant: 'Serra Azul', date: '04/12/2026', note: 'Substituição de periféricos' },
  { id: 'MOV-1046', item: 'Monitor Dell 24” P2422H', type: 'Saída', qty: 1, user: 'ti.pedro', plant: 'Matriz', date: '03/12/2026', note: 'Novo posto de trabalho' },
  { id: 'MOV-1045', item: 'Mouse óptico USB', type: 'Entrada', qty: 10, user: 'ti.vinicius', plant: 'Piso Forte', date: '03/12/2026', note: 'Compra mensal' },
]
const nav = [
  ['Visão geral', LayoutDashboard], ['Equipamentos', Monitor], ['Leitor QR', ScanLine], ['Movimentações', ArrowLeftRight],
  ['Relatórios', BarChart3], ['Usuários', Users], ['Configurações', Settings]
]
const IconItem = ({ type }) => {
  const C = ({laptop: Laptop, monitor: Monitor, keyboard: Keyboard, mouse: Mouse, headphones: Headphones, printer: Printer})[type] || Package
  return <C size={20}/>
}
function Stat({label,value,detail,icon:Icon,tone='blue'}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={'stat-icon '+tone}><Icon size={19}/></span></div><strong>{value}</strong><small>{detail}</small></div>
}
function App() {
  const [page,setPage] = useState('Visão geral')
  const [items,setItems] = useState(initialItems)
  const [query,setQuery] = useState('')
  const [plant,setPlant] = useState('Todas as plantas')
  const [mobileOpen,setMobileOpen] = useState(false)
  const [showNew,setShowNew] = useState(false)
  const [selected,setSelected] = useState(null)
  const [scannerOpen,setScannerOpen] = useState(false)
  const [scanResult,setScanResult] = useState('')
  const [newName,setNewName] = useState('')
  const [newCode,setNewCode] = useState('')
  const filtered = useMemo(()=>items.filter(i=>(plant==='Todas as plantas'||i.plant===plant)&&(`${i.name} ${i.code} ${i.category}`.toLowerCase().includes(query.toLowerCase()))),[items,plant,query])
  const low = items.filter(i=>i.qty<=i.min && i.status==='Ativo').length
  const addItem = (e)=>{e.preventDefault(); if(!newName.trim()||!newCode.trim())return;setItems(v=>[{id:Date.now(),qrCodeId:crypto.randomUUID(),code:newCode,name:newName,category:'Não categorizado',plant:'Matriz',qty:0,min:1,status:'Ativo',image:'laptop'},...v]);setNewName('');setNewCode('');setShowNew(false);setPage('Equipamentos')}
  const handleScan = (raw) => {
    setScanResult(raw)
    const match = items.find(item => raw === `ESTOQUE-TI-DEMO:${item.qrCodeId}`)
    setScannerOpen(false)
    if (match) setSelected(match)
    else window.alert('QR Code lido, mas não corresponde a um equipamento desta demonstração: ' + raw)
  }
  const title = page
  return <div className="app">
    <aside className={'sidebar '+(mobileOpen?'open':'')}>
      <div className="brand"><div className="brand-mark">CF</div><div><b>CARMELO FIOR</b><small>TECNOLOGIA DA INFORMAÇÃO</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="workspace"><span className="workspace-dot"/><div><b>Estoque TI</b><small>Ambiente de laboratório</small></div><ChevronDown size={16}/></div>
      <div className="nav-label">MENU PRINCIPAL</div>
      <nav>{nav.map(([label,Icon])=><button key={label} className={'nav-link '+(page===label?'active':'')} onClick={()=>{setPage(label);setMobileOpen(false)}}><Icon size={19}/><span>{label}</span>{label==='Equipamentos'&&<em>{items.length}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="lab-card"><div className="lab-icon"><Sparkles size={17}/></div><b>Versão 2.0</b><p>Novos recursos em validação. Os dados exibidos são demonstrativos.</p><span>LABORATÓRIO • NÃO É PRODUÇÃO</span></div><div className="profile"><div className="avatar">VP</div><div><b>Vinicius Prado</b><small>Administrador • Demonstração</small></div><MoreHorizontal size={18}/></div></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}
    <main className="main">
      <header className="topbar"><button className="hamburger" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{title}</b></div><div className="top-actions"><div className="env-pill"><span/> AMBIENTE DE TESTES</div><button className="icon-btn"><Bell size={19}/><i/></button><div className="top-avatar">VP</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">GESTÃO DE ATIVOS DE TI <span>•</span> V2.0</div><h1>{title}</h1><p>{page==='Visão geral'?'Acompanhe os indicadores e a situação do inventário de tecnologia.':page==='Equipamentos'?'Consulte, organize e identifique os equipamentos cadastrados.':page==='Movimentações'?'Acompanhe entradas, saídas e o histórico de movimentações.':'Área de demonstração para validação da experiência V2.'}</p></div>{page==='Equipamentos'&&<button className="primary-btn" onClick={()=>setShowNew(true)}><Plus size={18}/> Novo equipamento</button>}</div>
        {page==='Visão geral'&&<><div className="stats-grid"><Stat label="Total de equipamentos" value="1.284" detail="+ 6,8% em relação ao mês anterior" icon={Package}/><Stat label="Itens ativos" value="1.196" detail="93,1% do inventário" icon={CheckCircle2} tone="green"/><Stat label="Estoque baixo" value={String(low+12).padStart(2,'0')} detail="Itens abaixo do mínimo" icon={AlertTriangle} tone="amber"/><Stat label="Movimentações no mês" value="248" detail="+ 12,4% neste mês" icon={TrendingUp} tone="purple"/></div>
          <div className="dashboard-grid"><section className="panel inventory-panel"><div className="panel-head"><div><h3>Visão do inventário</h3><p>Distribuição demonstrativa por categoria</p></div><button className="subtle-btn">Este mês <ChevronDown size={15}/></button></div><div className="inventory-total"><strong>1.284</strong><span>equipamentos cadastrados</span></div><div className="bar-list">{[['Computadores',42,'538'],['Monitores',27,'347'],['Periféricos',19,'244'],['Impressoras',8,'103'],['Outros',4,'52']].map(([n,p,v],i)=><div className="bar-row" key={n}><div><span>{n}</span><b>{v}</b></div><div className="bar-track"><i style={{width:p+'%'}}/></div></div>)}</div></section>
          <section className="panel attention-panel"><div className="panel-head"><div><h3>Precisa de atenção</h3><p>Itens que exigem acompanhamento</p></div><span className="count-badge">{low+12}</span></div>{items.filter(i=>i.qty<=i.min).slice(0,3).map(i=><div className="attention-row" key={i.id}><div className="item-icon"><IconItem type={i.image}/></div><div className="attention-info"><b>{i.name}</b><small>{i.plant} • Mínimo: {i.min}</small></div><strong>{i.qty} un.</strong></div>)}<button className="text-link" onClick={()=>setPage('Equipamentos')}>Ver todos os itens <span>→</span></button></section></div>
          <section className="panel table-panel"><div className="panel-head"><div><h3>Movimentações recentes</h3><p>Últimas atividades registradas no ambiente de demonstração</p></div><button className="text-link" onClick={()=>setPage('Movimentações')}>Ver histórico <span>→</span></button></div><MovementTable data={movements.slice(0,3)}/></section></>}
        {page==='Equipamentos'&&<section className="panel table-panel"><div className="toolbar"><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por nome, código ou categoria..."/></div><select value={plant} onChange={e=>setPlant(e.target.value)}><option>Todas as plantas</option>{['Matriz','Serra Azul','Piso Forte','Cecafi RN','SC2'].map(p=><option key={p}>{p}</option>)}</select><button className="subtle-btn"><SlidersHorizontal size={16}/> Filtros</button><button className="subtle-btn"><Download size={16}/> Exportar</button></div><div className="table-wrap"><table><thead><tr><th>EQUIPAMENTO</th><th>CÓDIGO</th><th>PLANTA</th><th>QUANTIDADE</th><th>STATUS</th><th>QR CODE</th><th/></tr></thead><tbody>{filtered.map(i=><tr key={i.id}><td><div className="product-cell"><div className="item-icon"><IconItem type={i.image}/></div><div><b>{i.name}</b><small>{i.category}</small></div></div></td><td className="code">{i.code}</td><td>{i.plant}</td><td><b>{i.qty}</b> un.</td><td><span className={'status '+(i.status==='Ativo'?'good':'muted')}>{i.status}</span></td><td><button className="qr-btn" onClick={()=>setSelected(i)}><QrCode size={16}/> Visualizar</button></td><td><button className="dots"><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty">Nenhum equipamento encontrado.</div>}</div><div className="table-foot">Exibindo {filtered.length} de {items.length} registros demonstrativos <span>Atualizado agora</span></div></section>}
        {page==='Leitor QR'&&<section className="panel scanner-intro"><div className="scanner-hero-icon"><ScanLine size={30}/></div><h2>Leitor de QR Code</h2><p>Use a câmera do celular ou computador para ler a etiqueta e abrir a ficha demonstrativa do equipamento.</p><button className="primary-btn" onClick={()=>{setScanResult('');setScannerOpen(true)}}><Camera size={17}/> Abrir câmera e escanear</button><div className="scanner-note"><ShieldCheck size={16}/> A câmera só será acessada após sua autorização. Utilize o endereço HTTPS da Netlify ou localhost.</div>{scanResult&&<small className="scan-last">Última leitura: {scanResult}</small>}</section>}
        {page==='Movimentações'&&<section className="panel table-panel"><div className="toolbar"><div className="searchbox"><Search size={17}/><input placeholder="Buscar movimentação..."/></div><select><option>Todos os tipos</option><option>Entrada</option><option>Saída</option></select><button className="subtle-btn"><Download size={16}/> Exportar</button></div><MovementTable data={movements}/></section>}
        {page==='Relatórios'&&<div className="report-grid"><div className="panel report-card"><BarChart3/><h3>Relatório de estoque</h3><p>Posição atual do inventário por planta e categoria.</p><button className="subtle-btn">Visualizar relatório <Eye size={15}/></button></div><div className="panel report-card"><ArrowLeftRight/><h3>Histórico de movimentações</h3><p>Entradas, saídas, responsáveis e observações.</p><button className="subtle-btn">Visualizar relatório <Eye size={15}/></button></div><div className="panel report-card"><QrCode/><h3>Inventário por QR Code</h3><p>Identificação e consulta dos cadastros por código.</p><button className="subtle-btn">Em validação <Clock3 size={15}/></button></div></div>}
        {page==='Usuários'&&<section className="panel placeholder"><Users size={28}/><h3>Gestão de usuários</h3><p>Esta área receberá a importação controlada dos usuários e permissões da V1 após a validação da interface.</p><span className="status warning">Integração ainda não conectada</span></section>}
        {page==='Configurações'&&<section className="panel placeholder"><ShieldCheck size={28}/><h3>Configurações do ambiente</h3><p>O ambiente está isolado da produção. Nenhuma conexão com o banco V1 está configurada.</p><span className="status good">Isolamento visual ativo</span></section>}
      </div>
      <footer>© 2026 Cerâmica Carmelo Fior · Estoque TI V2.0 <span>Ambiente de laboratório</span></footer>
    </main>
    {showNew&&<div className="modal-bg" onClick={()=>setShowNew(false)}><form className="modal" onSubmit={addItem} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Novo equipamento</h2><p>Cadastro demonstrativo — sem gravação no banco</p></div><button type="button" className="icon-btn" onClick={()=>setShowNew(false)}><X/></button></div><label>Nome do equipamento<input required value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Ex.: Notebook Dell Latitude"/></label><label>Código interno<input required value={newCode} onChange={e=>setNewCode(e.target.value)} placeholder="Ex.: TI-007"/></label><div className="modal-actions"><button type="button" className="subtle-btn" onClick={()=>setShowNew(false)}>Cancelar</button><button className="primary-btn">Adicionar demonstração</button></div></form></div>}
    {selected&&<div className="modal-bg" onClick={()=>setSelected(null)}><div className="qr-modal" onClick={e=>e.stopPropagation()}><button className="modal-x" onClick={()=>setSelected(null)}><X/></button><div className="qr-art"><QRCodeSVG value={"ESTOQUE-TI-DEMO:" + selected.qrCodeId} size={124} level="H" includeMargin /></div><span className="eyebrow">IDENTIFICAÇÃO DO EQUIPAMENTO</span><h2>{selected.name}</h2><p>{selected.code} · {selected.plant}</p><div className="qr-info"><b>QR Code de teste escaneável</b><small>Este código usa o ID único {selected.qrCodeId} deste cadastro demonstrativo. Na integração, será substituído por uma URL persistente do banco V2.</small></div><button className="primary-btn full" onClick={()=>setSelected(null)}>Fechar</button></div></div>}
    {scannerOpen&&<ScannerModal onClose={()=>setScannerOpen(false)} onScan={handleScan}/>}
  </div>
}
function MovementTable({data}) { return <div className="table-wrap"><table><thead><tr><th>IDENTIFICAÇÃO</th><th>EQUIPAMENTO</th><th>TIPO</th><th>QTD.</th><th>USUÁRIO</th><th>DATA</th><th>OBSERVAÇÃO</th></tr></thead><tbody>{data.map(m=><tr key={m.id}><td className="code">{m.id}</td><td><b>{m.item}</b><small className="cell-sub">{m.plant}</small></td><td><span className={'movement '+(m.type==='Entrada'?'in':'out')}>{m.type}</span></td><td><b>{m.qty}</b></td><td>{m.user}</td><td>{m.date}</td><td>{m.note}</td></tr>)}</tbody></table></div> }
export default App
