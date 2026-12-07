// Dados demo para uso sem Supabase configurado
export const DEMO_EQUIPAMENTOS = [
  { id: '1', codigo: 'NB-001', nome: 'Notebook Dell Latitude 5420', descricao: 'Intel i5, 16GB RAM, 512GB SSD', categoria: 'Notebook',    estoque_atual: 2,  estoque_minimo: 3,  criado_em: new Date().toISOString() },
  { id: '2', codigo: 'MN-025', nome: 'Monitor LG 27" Full HD',      descricao: 'IPS, HDMI, DisplayPort',       categoria: 'Monitor',     estoque_atual: 5,  estoque_minimo: 5,  criado_em: new Date().toISOString() },
  { id: '3', codigo: 'TC-110', nome: 'Teclado USB Logitech K120',   descricao: 'ABNT2, cabo 1.8m',             categoria: 'Periférico',  estoque_atual: 50, estoque_minimo: 10, criado_em: new Date().toISOString() },
  { id: '4', codigo: 'NBK-012',nome: 'Nobreak SMS 1200VA',          descricao: 'Bivolt automático, 6 tomadas', categoria: 'Nobreak',     estoque_atual: 8,  estoque_minimo: 8,  criado_em: new Date().toISOString() },
  { id: '5', codigo: 'SW-005', nome: 'Switch Tp-Link 24 portas',    descricao: 'Gigabit, não gerenciável',     categoria: 'Rede',        estoque_atual: 0,  estoque_minimo: 2,  criado_em: new Date().toISOString() },
  { id: '6', codigo: 'PR-033', nome: 'Impressora HP LaserJet',      descricao: 'Mono, rede WiFi',              categoria: 'Impressora',  estoque_atual: 3,  estoque_minimo: 1,  criado_em: new Date().toISOString() },
  { id: '7', codigo: 'PC-017', nome: 'Desktop Lenovo ThinkCentre',  descricao: 'i7, 32GB RAM, SSD 1TB',       categoria: 'Desktop',     estoque_atual: 1,  estoque_minimo: 2,  criado_em: new Date().toISOString() },
  { id: '8', codigo: 'MS-008', nome: 'Mouse sem fio Logitech M370', descricao: 'Unifying receiver',            categoria: 'Periférico',  estoque_atual: 22, estoque_minimo: 10, criado_em: new Date().toISOString() },
]

export const DEMO_MOVIMENTACOES = [
  { id: 'm1', equipamento_id: '3', tipo: 'SAIDA',   quantidade: 5,  usuario: 'João Silva',    departamento: 'TI',        observacao: '',              data_movimentacao: new Date(Date.now() - 3600000).toISOString() },
  { id: 'm2', equipamento_id: '1', tipo: 'ENTRADA', quantidade: 2,  usuario: 'Maria Santos',  departamento: 'Compras',   observacao: 'NF 12345',      data_movimentacao: new Date(Date.now() - 7200000).toISOString() },
  { id: 'm3', equipamento_id: '4', tipo: 'SAIDA',   quantidade: 1,  usuario: 'Pedro Alves',   departamento: 'Produção',  observacao: 'Setor Forno',   data_movimentacao: new Date(Date.now() - 86400000).toISOString() },
  { id: 'm4', equipamento_id: '6', tipo: 'ENTRADA', quantidade: 3,  usuario: 'Ana Costa',     departamento: 'TI',        observacao: 'Reposição',     data_movimentacao: new Date(Date.now() - 172800000).toISOString() },
  { id: 'm5', equipamento_id: '8', tipo: 'SAIDA',   quantidade: 4,  usuario: 'Carlos Lima',   departamento: 'RH',        observacao: '',              data_movimentacao: new Date(Date.now() - 259200000).toISOString() },
  { id: 'm6', equipamento_id: '2', tipo: 'SAIDA',   quantidade: 2,  usuario: 'Lucia Ferreira', departamento: 'Financeiro',observacao: '',             data_movimentacao: new Date(Date.now() - 345600000).toISOString() },
]

export const CATEGORIAS = [
  'Notebook', 'Desktop', 'Monitor', 'Periférico',
  'Nobreak', 'Rede', 'Impressora', 'Servidor', 'Outro',
]

export const DEPARTAMENTOS = [
  'Marketing', 'Exportação', 'Financeiro', 'Cobrança', 'T.I',
  'Crédito', 'Controladoria', 'Compras', 'Contabilidade', 'Recebimento',
  'SAC', 'RH', 'DO', 'Expedição', 'Comercial', 'Faturamento',
  'Produção', 'Segurança do Trabalho', 'Almoxarifado',
]

export function calcStatus(estoque_atual, estoque_minimo) {
  if (estoque_atual < estoque_minimo)  return 'critico'
  if (estoque_atual === estoque_minimo) return 'atencao'
  return 'regular'
}

export function statusLabel(status) {
  return { critico: 'Crítico', atencao: 'Atenção', regular: 'Regular' }[status] ?? status
}

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function formatDateShort(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

export const isDemo = () =>
  !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co'
