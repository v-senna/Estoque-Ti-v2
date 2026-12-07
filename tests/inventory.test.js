import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyStockMovement,
  buildQrUrl,
  extractQrCodeId,
  findItemByQrPayload,
  makeDemoItem,
} from '../src/lib/inventory.js'

const items = [
  { codigo: 'TI-001', qr_code_id: '11111111-1111-4111-8111-111111111001', nome: 'Notebook teste', estoque_atual: 18 },
  { codigo: 'TI-002', qr_code_id: '22222222-2222-4222-8222-222222222002', nome: 'Monitor teste', estoque_atual: 26 },
]

test('cada cadastro gera QR URL com UUID próprio', () => {
  const first = buildQrUrl('https://v2-lab.netlify.app', items[0].qr_code_id)
  const second = buildQrUrl('https://v2-lab.netlify.app', items[1].qr_code_id)
  assert.match(first, /\/equipamento\/11111111-1111-4111-8111-111111111001$/)
  assert.notEqual(first, second)
})

test('scanner extrai somente UUID de URL de equipamento válida', () => {
  assert.equal(extractQrCodeId(buildQrUrl('https://v2-lab.netlify.app', items[1].qr_code_id)), items[1].qr_code_id)
  assert.equal(extractQrCodeId('https://v2-lab.netlify.app/equipamentos'), null)
  assert.equal(extractQrCodeId('conteudo aleatorio'), null)
})

test('consulta encontra cadastro pelo QR UUID, não pelo código comercial', () => {
  const payload = buildQrUrl('https://v2-lab.netlify.app', items[1].qr_code_id)
  assert.equal(findItemByQrPayload(items, payload), items[1])
  assert.equal(findItemByQrPayload(items, 'TI-001'), null)
})

test('QR permanece igual e não codifica quantidade após entrada e saída', () => {
  const qrBefore = buildQrUrl('https://v2-lab.netlify.app', items[0].qr_code_id)
  const afterEntry = applyStockMovement(items[0].estoque_atual, 'ENTRADA', 5)
  const afterExit = applyStockMovement(afterEntry, 'SAIDA', 8)
  const qrAfter = buildQrUrl('https://v2-lab.netlify.app', items[0].qr_code_id)
  assert.equal(afterExit, 15)
  assert.equal(qrBefore, qrAfter)
  assert.equal(qrAfter.includes('15'), false)
})

test('cada cadastro novo recebe UUIDs independentes e foto vazia', () => {
  const first = makeDemoItem({ codigo: 'TI-NEW-1' })
  const second = makeDemoItem({ codigo: 'TI-NEW-2' })
  assert.notEqual(first.id, second.id)
  assert.notEqual(first.qr_code_id, second.qr_code_id)
  assert.equal(first.foto_data_url, '')
})

test('entrada soma e saída subtrai sem deixar saldo negativo', () => {
  assert.equal(applyStockMovement(18, 'ENTRADA', 5), 23)
  assert.equal(applyStockMovement(18, 'SAIDA', 5), 13)
  assert.throws(() => applyStockMovement(2, 'SAIDA', 3), /Estoque insuficiente/)
})

test('movimentação rejeita zero, negativos, frações e tipo inválido', () => {
  assert.throws(() => applyStockMovement(10, 'ENTRADA', 0))
  assert.throws(() => applyStockMovement(10, 'SAIDA', -1))
  assert.throws(() => applyStockMovement(10, 'ENTRADA', 1.5))
  assert.throws(() => applyStockMovement(10, 'AJUSTE', 1))
})
