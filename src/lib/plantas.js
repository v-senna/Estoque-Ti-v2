import { DEMO_EQUIPAMENTOS, DEMO_MOVIMENTACOES } from './constants.js'
export const PLANTAS = [
  { codigo: '01', nome: 'Matriz' }, { codigo: '03', nome: 'Serra Azul' },
  { codigo: '05', nome: 'Piso Forte' }, { codigo: '33', nome: 'Cecafi RN' },
  { codigo: '35', nome: 'SC2' },
]
const demos = new Map()
export function demoPlanta(planta) {
  if (!PLANTAS.some(p => p.codigo === planta)) throw new Error('Selecione uma planta válida.')
  if (!demos.has(planta)) demos.set(planta, {
    equipamentos: DEMO_EQUIPAMENTOS.map(e => ({ ...e, planta_id: planta, id: `${planta}-${e.id}` })),
    movimentacoes: DEMO_MOVIMENTACOES.map(m => ({ ...m, planta_id: planta, id: `${planta}-${m.id}`, equipamento_id: `${planta}-${m.equipamento_id}` })),
  })
  return demos.get(planta)
}
