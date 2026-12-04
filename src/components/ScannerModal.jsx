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
        if (!navigator.mediaDevices?.getUserMedia || !navigator.mediaDevices?.enumerateDevices) {
          throw new Error('Este navegador não disponibiliza acesso à câmera. Abra o aplicativo em um navegador atualizado usando HTTPS.')
        }

        // Solicita permissão primeiro; assim os navegadores podem revelar os nomes
        // das câmeras e conseguimos priorizar a traseira nos celulares.
        const permissionStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        })
        const permissionTrack = permissionStream.getVideoTracks()[0]
        const permissionDeviceId = permissionTrack?.getSettings?.().deviceId
        permissionStream.getTracks().forEach(track => track.stop())

        const allDevices = await navigator.mediaDevices.enumerateDevices()
        const cameras = allDevices.filter(device => device.kind === 'videoinput')
        if (cancelled) return
        setDevices(cameras)
        if (!cameras.length) throw new Error('Nenhuma câmera foi encontrada neste dispositivo.')

        const rear = cameras.find(device => /back|rear|traseira|environment|environment-facing/i.test(device.label))
        const preferredId = rear?.deviceId || permissionDeviceId || cameras[0].deviceId
        const selectedId = deviceId || preferredId
        if (!deviceId && selectedId) {
          setDeviceId(selectedId)
          return
        }

        controlsRef.current = await reader.decodeFromVideoDevice(
          selectedId,
          videoRef.current,
          result => {
            if (result) {
              controlsRef.current?.stop()
              onScanRef.current(result.getText())
            }
          }
        )
        if (!cancelled) setStarting(false)
      } catch (e) {
        if (!cancelled) {
          const message = e?.name === 'NotAllowedError'
            ? 'A permissão da câmera foi negada. Autorize o acesso nas configurações do navegador e tente novamente.'
            : e?.name === 'NotFoundError'
              ? 'Nenhuma câmera disponível foi encontrada.'
              : e?.message || 'Não foi possível acessar a câmera.'
          setError(message)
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
          {devices.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || 'Câmera ' + (index + 1)}</option>)}
        </select>
      </label>}
      <div className="video-frame"><video ref={videoRef} muted playsInline /><div className="scan-frame" /></div>
      {starting && !error && <p className="scanner-status">Iniciando câmera…</p>}
      {error && <div className="scanner-error"><Camera size={22}/><b>Câmera indisponível</b><span>{error}</span><small>Verifique a permissão do navegador e use o endereço HTTPS publicado na Netlify ou localhost.</small><button className="subtle-btn" onClick={() => { setError(''); setStarting(true); setDeviceId('') }}>Tentar novamente</button></div>}
      <div className="scanner-actions"><button className="subtle-btn" onClick={onClose}>Fechar leitor</button></div>
    </section>
  </div>
}
