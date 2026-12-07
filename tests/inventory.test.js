import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyStockMovement,
  buildQrUrl,
  extractEquipmentId,
  findItemByQrPayload,
  makeDemoItem,
} from '../src/lib/inventory.js'

const items = [
  { id: '11111111-1111-4111-8111-111111111001', codigo: 'TI-001', nome: 'Notebook teste', estoque_atual: 18 },
  { id: '22222222-2222-4222-8222-222222222002', codigo: 'TI-002', nome: 'Monitor teste', estoque_atual: 26 },
]

test('QR Code usa diretamente o ID primário de cada cadastro', () => {
  const first = buildQrUrl('https://v2-lab.netlify.app', items[0].id)
  const second = buildQrUrl('https://v2-lab.netlify.app', items[1].id)
  assert.match(first, /\/equipamento\/11111111-1111-4111-8111-111111111001$/)
  assert.notEqual(first, second)
})

test('scanner extrai somente UUID de rota válida de equipamento', () => {
  assert.equal(extractEquipmentId(buildQrUrl('https://v2-lab.netlify.app', items[1].id)), items[1].id)
  assert.equal(extractEquipmentId('https://v2-lab.netlify.app/equipamentos'), null)
  assert.equal(extractEquipmentId('conteudo aleatorio'), null)
})

test('consulta identifica o registro pelo ID primário, não pela referência comercial', () => {
  const payload = buildQrUrl('https://v2-lab.netlify.app', items[1].id)
  assert.equal(findItemByQrPayload(items, payload), items[1])
  assert.equal(findItemByQrPayload(items, 'TI-001'), null)
})

test('QR permanece igual após entrada e saída, sem codificar a quantidade', () => {
  const qrBefore = buildQrUrl('https://v2-lab.netlify.app', items[0].id)
  const afterEntry = applyStockMovement(items[0].estoque_atual, 'ENTRADA', 5)
  const afterExit = applyStockMovement(afterEntry, 'SAIDA', 8)
  const qrAfter = buildQrUrl('https://v2-lab.netlify.app', items[0].id)
  assert.equal(afterExit, 15)
  assert.equal(qrBefore, qrAfter)
  assert.equal(qrAfter.includes('15'), false)
})

test('novo cadastro recebe ID primário que também é o ID do QR', () => {
  const first = makeDemoItem({ codigo: 'TI-NEW-1' })
  const second = makeDemoItem({ codigo: 'TI-NEW-2' })
  assert.notEqual(first.id, second.id)
  assert.equal(first.qr_code_id, first.id)
  assert.equal(second.qr_code_id, second.id)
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
