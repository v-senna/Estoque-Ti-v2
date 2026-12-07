export function buildQrUrl(origin, equipmentId) {
  if (!origin || !equipmentId || typeof equipmentId !== 'string') throw new Error('Origem ou ID do equipamento inválido')
  const url = new URL(`/equipamento/${encodeURIComponent(equipmentId)}`, origin)
  return url.toString()
}

export function extractEquipmentId(payload) {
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
  const id = extractEquipmentId(payload)
  if (!id) return null
  return items.find(item => item.id === id) ?? null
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
  const id = crypto.randomUUID()
  return {
    id,
    qr_code_id: id,
    foto_data_url: '',
    estoque_atual: 0,
    estoque_minimo: 0,
    ativo: true,
    ...data,
    id,
    qr_code_id: id,
  }
}
