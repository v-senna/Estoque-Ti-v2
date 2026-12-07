import test from 'node:test'
import assert from 'node:assert/strict'
import { applyStockMovement, buildDemoQrPayload, findItemByQrPayload, makeDemoItem } from '../src/lib/inventory.js'

const items = [
  { code: 'TI-001', qrCodeId: 'uuid-falso-001', name: 'Notebook teste' },
  { code: 'TI-002', qrCodeId: 'uuid-falso-002', name: 'Monitor teste' }
]

test('cada equipamento gera payload QR baseado no UUID próprio', () => {
  assert.equal(buildDemoQrPayload(items[0].qrCodeId), 'ESTOQUE-TI-DEMO:uuid-falso-001')
  assert.notEqual(buildDemoQrPayload(items[0].qrCodeId), buildDemoQrPayload(items[1].qrCodeId))
})

test('leitura de QR encontra o equipamento pelo UUID, não pelo código comercial', () => {
  assert.equal(findItemByQrPayload(items, buildDemoQrPayload('uuid-falso-002')), items[1])
})

test('QR desconhecido ou fora do padrão não encontra equipamento', () => {
  assert.equal(findItemByQrPayload(items, 'ESTOQUE-TI-DEMO:uuid-nao-cadastrado'), null)
  assert.equal(findItemByQrPayload(items, 'TI-001'), null)
})

test('entrada soma quantidade', () => {
  assert.equal(applyStockMovement(18, 'ENTRADA', 5), 23)
})

test('saída subtrai quantidade sem deixar saldo negativo', () => {
  assert.equal(applyStockMovement(18, 'SAIDA', 5), 13)
  assert.throws(() => applyStockMovement(2, 'SAIDA', 3), /Estoque insuficiente/)
})

test('movimentação rejeita zero, negativos, frações e tipo inválido', () => {
  assert.throws(() => applyStockMovement(10, 'ENTRADA', 0))
  assert.throws(() => applyStockMovement(10, 'SAIDA', -1))
  assert.throws(() => applyStockMovement(10, 'ENTRADA', 1.5))
  assert.throws(() => applyStockMovement(10, 'AJUSTE', 1))
})

test('cada novo cadastro fictício recebe UUID e QR Code independentes', () => {
  const first = makeDemoItem({ code:'TI-NEW-1', name:'Item falso 1' })
  const second = makeDemoItem({ code:'TI-NEW-2', name:'Item falso 2' })
  assert.notEqual(first.id, second.id)
  assert.notEqual(first.qrCodeId, second.qrCodeId)
})
