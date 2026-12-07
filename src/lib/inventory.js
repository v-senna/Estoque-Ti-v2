export function buildQrUrl(origin, qrCodeId) {
  if (!origin || !qrCodeId || typeof qrCodeId !== 'string') throw new Error('Origem ou ID QR inválido')
  const url = new URL(`/equipamento/${encodeURIComponent(qrCodeId)}`, origin)
  return url.toString()
}

export function extractQrCodeId(payload) {
  if (typeof payload !== 'string' || !payload.trim()) return null
  try {
    const url = new URL(payload, 'https://estoque-ti-v2.invalid')
    const match = url.pathname.match(/^\/equipamento\/([0-9a-f-]{36})\/?$/i)
    return match ? match[1] : null
  } catch {
    return null
  }
}

export function findItemByQrPayload(items, payload) {
  const id = extractQrCodeId(payload)
  if (!id) return null
  return items.find(item => item.qr_code_id === id) ?? null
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
    qr_code_id: crypto.randomUUID(),
    foto_data_url: '',
    estoque_atual: 0,
    estoque_minimo: 0,
    ativo: true,
    ...data,
  }
}
