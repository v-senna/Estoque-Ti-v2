import * as XLSX from 'xlsx'
import { CATEGORIAS } from './constants.js'
export const COLUNAS = ['Código', 'Nome', 'Categoria', 'Quantidade', 'Estoque Mínimo']
const normalizar = v => String(v ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export function parseSheet(workbook) {
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  if (!sheet) return { rows: [], errors: ['Planilha vazia.'] }
  const grid = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', blankrows: true })
  const errors = []
  if (!grid.length) return { rows: [], errors: ['Planilha vazia.'] }
  const headers = grid[0]
  if (headers.length !== 5 || COLUNAS.some((c, i) => normalizar(headers[i]) !== normalizar(c))) {
    return { rows: [], errors: ['Linha 1: use exatamente as colunas Código, Nome, Categoria, Quantidade, Estoque Mínimo, nesta ordem. Baixe a planilha padrão.'] }
  }
  const codes = new Set()
  const rows = []
  grid.slice(1).forEach((cells, i) => {
    if (cells.every(c => String(c).trim() === '')) return
    const linha = i + 2
    const values = cells.map(c => String(c).trim())
    COLUNAS.forEach((c, j) => { if (!values[j]) errors.push(`Linha ${linha}, ${c}: preenchimento obrigatório.`) })
    if (cells.slice(5).some(c => String(c).trim())) errors.push(`Linha ${linha}: há campos fora do padrão.`)
    const codigo = (values[0] || '').toUpperCase()
    if (codes.has(codigo)) errors.push(`Linha ${linha}, Código: código duplicado (${codigo}).`)
    codes.add(codigo)
    const categoria = CATEGORIAS.find(c => normalizar(c) === normalizar(values[2]))
    if (values[2] && !categoria) errors.push(`Linha ${linha}, Categoria: use ${CATEGORIAS.join(', ')}.`)
    for (const j of [3, 4]) {
      if (values[j] && (!/^\d+$/.test(values[j]) || !Number.isSafeInteger(Number(values[j])) || Number(values[j]) > 2147483647)) errors.push(`Linha ${linha}, ${COLUNAS[j]}: informe um inteiro não negativo até 2147483647.`)
    }
    rows.push({ codigo, nome: values[1], categoria, estoque_atual: Number(values[3]), estoque_minimo: Number(values[4]) })
  })
  if (!rows.length) errors.push('Planilha sem equipamentos preenchidos.')
  return { rows: errors.length ? [] : rows, errors }
}
export function criarModelo() {
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([COLUNAS, ['NB-100', 'Notebook de teste', 'Notebook', 5, 2]]), 'Equipamentos')
  return book
}
