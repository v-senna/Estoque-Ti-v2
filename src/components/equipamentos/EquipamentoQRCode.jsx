import { QRCodeSVG } from 'qrcode.react'
import { buildQrUrl } from '../../lib/inventory'
import { Printer } from 'lucide-react'

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char])
}

export function EquipamentoQRCode({ equipamento, plantaNome = '' }) {
  if (!equipamento?.qr_code_id) return null
  const url = buildQrUrl(window.location.origin, equipamento.qr_code_id)

  function imprimir() {
    const svg = document.getElementById(`qr-${equipamento.qr_code_id}`)?.outerHTML
    if (!svg) return
    const popup = window.open('', '_blank', 'width=480,height=560')
    if (!popup) {
      window.alert('O navegador bloqueou a janela de impressão. Permita pop-ups para este site.')
      return
    }
    popup.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Etiqueta ${escapeHtml(equipamento.codigo)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;margin:0;padding:20px;color:#111}
      .label{width:340px;margin:0 auto;border:1px solid #bbb;border-radius:12px;padding:18px;text-align:center}
      svg{width:190px;height:190px}h1{font-size:17px;margin:10px 0 5px}p{font-size:12px;margin:4px 0}
      .brand{font-size:10px;font-weight:bold;letter-spacing:2px;color:#0F1B3B;margin-bottom:8px}
      .id{font:10px monospace;color:#555;overflow-wrap:anywhere;margin-top:8px}
      @media print{body{padding:0}.label{border:0}}
    </style></head><body><div class="label"><div class="brand">CARMELO FIOR · T.I.</div>${svg}<h1>${escapeHtml(equipamento.nome)}</h1><p>Referência: ${escapeHtml(equipamento.codigo)}</p><p>Planta: ${escapeHtml(plantaNome)}</p><div class="id">ID: ${escapeHtml(equipamento.qr_code_id)}</div></div><script>window.onload=()=>window.print()</script></body></html>`)
    popup.document.close()
  }

  return <section className="card" style={{padding:16,display:'grid',justifyItems:'center',gap:9}}>
    <div style={{fontWeight:800,fontSize:13,color:'#0F1B3B'}}>Identificação QR Code</div>
    <QRCodeSVG id={`qr-${equipamento.qr_code_id}`} value={url} size={148} level="H" includeMargin/>
    <div style={{fontSize:11,color:'#64748b',textAlign:'center'}}>QR permanente do cadastro · não muda com as movimentações</div>
    <div style={{fontSize:10,color:'#94a3b8',fontFamily:'monospace',overflowWrap:'anywhere',textAlign:'center'}}>{equipamento.qr_code_id}</div>
    <button type="button" className="btn btn-outline" onClick={imprimir}><Printer size={15}/> Imprimir etiqueta</button>
  </section>
}
