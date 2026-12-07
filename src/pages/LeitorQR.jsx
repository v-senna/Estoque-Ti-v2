import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { Camera, ScanLine, X } from 'lucide-react'
import { Modal } from '../components/ui/Modal'
import { extractEquipmentId } from '../lib/inventory'

export default function LeitorQR() {
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const controlsRef = useRef(null)
  const sessionRef = useRef(0)
  const [iniciando, setIniciando] = useState(false)
  const [erro, setErro] = useState('')
  const [cameras, setCameras] = useState([])
  const [cameraId, setCameraId] = useState('')
  const [aberto, setAberto] = useState(false)

  const pararCamera = useCallback(() => {
    sessionRef.current += 1
    controlsRef.current?.stop()
    controlsRef.current = null
    const video = videoRef.current
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop())
      video.srcObject = null
    }
  }, [])

  const tratarLeitura = useCallback((texto) => {
    const id = extractEquipmentId(texto)
    if (!id) {
      setErro('Este QR Code não corresponde a um equipamento cadastrado no Estoque TI V2.')
      return
    }
    pararCamera()
    setAberto(false)
    navigate(`/equipamento/${id}`)
  }, [navigate, pararCamera])

  const iniciarCamera = useCallback(async (selecionada = '') => {
    const sessao = ++sessionRef.current
    controlsRef.current?.stop()
    controlsRef.current = null
    setErro('')
    setIniciando(true)

    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('O acesso à câmera exige HTTPS. Abra o site publicado na Netlify.')
      }

      const permissionStream = await navigator.mediaDevices.getUserMedia({
        video: selecionada ? { deviceId: { exact: selecionada } } : { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      if (sessao !== sessionRef.current) {
        permissionStream.getTracks().forEach(track => track.stop())
        return
      }

      const preferredDeviceId = permissionStream.getVideoTracks()[0]?.getSettings?.().deviceId || ''
      permissionStream.getTracks().forEach(track => track.stop())

      const devices = (await navigator.mediaDevices.enumerateDevices()).filter(device => device.kind === 'videoinput')
      if (sessao !== sessionRef.current) return
      setCameras(devices)
      const rear = devices.find(device => /back|rear|traseira|environment|environment-facing/i.test(device.label))
      const selectedId = selecionada || rear?.deviceId || preferredDeviceId || devices[0]?.deviceId
      if (!selectedId) throw new Error('Nenhuma câmera foi encontrada neste dispositivo.')
      if (!videoRef.current) throw new Error('A visualização da câmera ainda não está pronta. Tente novamente.')

      const reader = new BrowserMultiFormatReader()
      const controls = await reader.decodeFromVideoDevice(selectedId, videoRef.current, result => {
        if (result && sessao === sessionRef.current) tratarLeitura(result.getText())
      })
      if (sessao !== sessionRef.current) {
        controls.stop()
        return
      }
      controlsRef.current = controls
      setCameraId(selectedId)
    } catch (error) {
      if (sessao !== sessionRef.current) return
      const message = error?.name === 'NotAllowedError'
        ? 'Permissão da câmera negada. Autorize o acesso nas configurações do navegador.'
        : error?.name === 'NotFoundError'
          ? 'Nenhuma câmera disponível foi encontrada.'
          : error?.name === 'NotReadableError'
            ? 'A câmera está sendo usada por outro aplicativo. Feche os outros aplicativos e tente novamente.'
            : error?.message || 'Não foi possível acessar a câmera.'
      setErro(message)
    } finally {
      if (sessao === sessionRef.current) setIniciando(false)
    }
  }, [tratarLeitura])

  useEffect(() => {
    if (aberto) iniciarCamera()
    else pararCamera()
  }, [aberto, iniciarCamera, pararCamera])

  useEffect(() => () => pararCamera(), [pararCamera])

  return <div style={{padding:16,maxWidth:560,margin:'0 auto',display:'grid',gap:14}}>
    <h2 style={{fontSize:20,margin:0,color:'#0F1B3B'}}>Leitor de QR Code</h2>
    <p style={{fontSize:13,color:'#64748b',margin:0}}>Aponte a câmera para a etiqueta. O sistema identifica o registro pelo ID primário e consulta a quantidade atual.</p>
    {erro && !aberto && <div role="alert" className="alert alert-error">{erro}</div>}
    <div className="card" style={{padding:18,display:'grid',justifyItems:'center',gap:12}}>
      <div style={{width:64,height:64,borderRadius:16,background:'#e8ebf2',color:'#0F1B3B',display:'grid',placeItems:'center'}}><ScanLine size={30}/></div>
      <b style={{color:'#0F1B3B'}}>Pronto para escanear</b>
      <span style={{fontSize:12,color:'#64748b',textAlign:'center'}}>O QR Code contém apenas a URL e o ID do equipamento. A quantidade é consultada separadamente.</span>
      <button className="btn btn-primary" onClick={()=>{setErro('');setAberto(true)}} disabled={iniciando}>
        <Camera size={17}/> {iniciando?'Iniciando câmera...':'Abrir câmera'}
      </button>
    </div>

    {aberto && <Modal open={aberto} onClose={()=>{pararCamera();setAberto(false)}} title="Escanear equipamento">
      <div style={{display:'grid',gap:12}}>
        {cameras.length>1 && <label className="form-group"><span className="form-label">Câmera</span><select className="form-control" value={cameraId} onChange={event=>iniciarCamera(event.target.value)}>{cameras.map((camera,index)=><option key={camera.deviceId} value={camera.deviceId}>{camera.label||'Câmera '+(index+1)}</option>)}</select></label>}
        <div style={{background:'#0b1424',borderRadius:12,overflow:'hidden',position:'relative',aspectRatio:'4/3'}}>
          <video ref={videoRef} muted playsInline style={{width:'100%',height:'100%',objectFit:'cover'}}/>
          <div style={{position:'absolute',width:'70%',aspectRatio:1,border:'3px solid #60a5fa',borderRadius:16,left:'15%',top:'50%',transform:'translateY(-50%)',pointerEvents:'none'}}/>
        </div>
        {iniciando && <p role="status" style={{textAlign:'center',fontSize:12,color:'#64748b'}}>Iniciando câmera...</p>}
        {erro && <div role="alert" className="alert alert-error" style={{display:'grid',gap:8}}><span>{erro}</span><button type="button" className="btn btn-ghost" onClick={()=>iniciarCamera(cameraId)}>Tentar novamente</button></div>}
        <button className="btn btn-ghost" onClick={()=>{pararCamera();setAberto(false)}}><X size={16}/> Fechar leitor</button>
      </div>
    </Modal>}
  </div>
}
