import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { Camera, X } from 'lucide-react'

export default function ScannerModal({ onClose, onScan }) {
  const videoRef = useRef(null)
  const onScanRef = useRef(onScan)
  const controlsRef = useRef(null)
  const [devices, setDevices] = useState([])
  const [deviceId, setDeviceId] = useState('')
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(true)
  useEffect(() => { onScanRef.current = onScan }, [onScan])

  useEffect(() => {
    let cancelled = false
    const reader = new BrowserMultiFormatReader()
    async function start() {
      try {
        const cameras = await reader.listVideoInputDevices()
        if (cancelled) return
        setDevices(cameras)
        const rear = cameras.find(d => /back|rear|traseira|environment/i.test(d.label))
        const selectedId = deviceId || rear?.deviceId || cameras[0]?.deviceId
        if (!selectedId) throw new Error('Nenhuma câmera foi encontrada neste dispositivo.')
        if (!deviceId) setDeviceId(selectedId)
        controlsRef.current = await reader.decodeFromVideoDevice(selectedId, videoRef.current, result => {
          if (result) {
            controlsRef.current?.stop()
            onScanRef.current(result.getText())
          }
        })
        if (!cancelled) setStarting(false)
      } catch (e) {
        if (!cancelled) {
          setError(e?.message || 'Não foi possível acessar a câmera.')
          setStarting(false)
        }
      }
    }
    start()
    return () => {
      cancelled = true
      controlsRef.current?.stop()
      controlsRef.current = null
      reader.reset?.()
    }
  }, [deviceId])

  return <div className="modal-bg scanner-bg" onClick={onClose}>
    <section className="scanner-modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head">
        <div><h2>Escanear equipamento</h2><p>Posicione o QR Code dentro da área da câmera.</p></div>
        <button className="icon-btn" onClick={onClose} aria-label="Fechar leitor"><X /></button>
      </div>
      {devices.length > 1 && <label className="camera-select">Câmera
        <select value={deviceId} onChange={e => { setStarting(true); setError(''); setDeviceId(e.target.value) }}>
          {devices.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Câmera ' + (i + 1)}</option>)}
        </select>
      </label>}
      <div className="video-frame"><video ref={videoRef} muted playsInline /><div className="scan-frame" /></div>
      {starting && !error && <p className="scanner-status">Iniciando câmera…</p>}
      {error && <div className="scanner-error"><Camera size={22}/><b>Câmera indisponível</b><span>{error}</span><small>Use HTTPS ou localhost, permita o acesso à câmera no navegador e tente novamente.</small></div>}
      <div className="scanner-actions"><button className="subtle-btn" onClick={onClose}>Fechar leitor</button></div>
    </section>
  </div>
}
