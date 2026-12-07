import { DEMO_EQUIPAMENTOS, DEMO_MOVIMENTACOES } from './constants.js'

export const PLANTAS = [
  { codigo: '01', nome: 'Matriz' },
  { codigo: '03', nome: 'Serra Azul' },
  { codigo: '05', nome: 'Piso Forte' },
  { codigo: '33', nome: 'Cecafi RN' },
  { codigo: '35', nome: 'SC2' },
]

const demos = new Map()
const storageKey = planta => `estoque-ti-v2-demo-${planta}`

function uuidDemo(planta, id) {
  const value = String(Number(planta) * 1000 + Number(id)).padStart(12, '0')
  return `00000000-0000-4000-8000-${value}`
}

function criarBase(planta) {
  return {
    equipamentos: DEMO_EQUIPAMENTOS.map(e => {
      const id = uuidDemo(planta, e.id)
      return {
        ...e,
        planta_id: planta,
        id,
        qr_code_id: id,
        unidade_medida: 'UN',
        ativo: true,
        foto_data_url: '',
      }
    }),
    movimentacoes: DEMO_MOVIMENTACOES.map(m => ({
      ...m,
      planta_id: planta,
      id: `${planta}-${m.id}`,
      equipamento_id: uuidDemo(planta, m.equipamento_id),
    })),
  }
}

export function demoPlanta(planta) {
  if (!PLANTAS.some(p => p.codigo === planta)) throw new Error('Selecione uma planta válida.')
  if (!demos.has(planta)) {
    let data = null
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(storageKey(planta)) : null
      if (saved) data = JSON.parse(saved)
    } catch (error) {
      console.warn('[V2 demo] Não foi possível carregar os dados locais:', error)
    }
    demos.set(planta, data?.equipamentos && data?.movimentacoes ? data : criarBase(planta))
  }
  return demos.get(planta)
}

export function persistirDemoPlanta(planta) {
  const data = demos.get(planta)
  if (!data || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(storageKey(planta), JSON.stringify(data))
  } catch (error) {
    console.warn('[V2 demo] Não foi possível persistir os dados locais:', error)
    throw new Error('Não foi possível salvar os dados de homologação neste navegador. Reduza o tamanho da foto e tente novamente.')
  }
}
