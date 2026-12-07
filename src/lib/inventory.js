export const DEMO_QR_PREFIX = 'ESTOQUE-TI-DEMO:'

export function buildDemoQrPayload(qrCodeId) {
  if (!qrCodeId || typeof qrCodeId !== 'string') throw new Error('QR Code ID inválido')
  return DEMO_QR_PREFIX + qrCodeId
}

export function findItemByQrPayload(items, payload) {
  if (typeof payload !== 'string' || !payload.startsWith(DEMO_QR_PREFIX)) return null
  const id = payload.slice(DEMO_QR_PREFIX.length)
  return items.find(item => item.qrCodeId === id) ?? null
}

export function applyStockMovement(currentQuantity, type, amount) {
  if (!Number.isInteger(currentQuantity) || currentQuantity < 0) throw new Error('Saldo atual inválido')
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Quantidade deve ser um inteiro positivo')
  if (type === 'ENTRADA') return currentQuantity + amount
  if (type === 'SAIDA') {
    if (amount > currentQuantity) throw new Error('Estoque insuficiente')
    return currentQuantity - amount
  }
  throw new Error('Tipo de movimentação inválido')
}

export function makeDemoItem(data) {
  return {
    id: crypto.randomUUID(),
    qrCodeId: crypto.randomUUID(),
    fotoUrl: '',
    qty: 0,
    min: 0,
    status: 'Ativo',
    ...data,
  }
}
