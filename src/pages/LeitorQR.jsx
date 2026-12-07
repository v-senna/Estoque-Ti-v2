import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { Camera, ScanLine, X } from 'lucide-react'
import { Modal } from '../components/ui/Modal'

export default function LeitorQR() {
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const controlsRef = useRef(null)
  const readerRef = useRef(null)
  const [iniciando, setIniciando] = useState(false)
  const [erro, setErro] = useState('')
  const [cameras, setCameras] = useState([])
  const [cameraId, setCameraId] = useState('')
  const [aberto, setAberto] = useState(false)

  const pararCamera = useCallback(() => {
    controlsRef.current?.stop()
    controlsRef.current = null
    const video = videoRef.current
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop())
      video.srcObject = null
    }
  }, [])

  const tratarLeitura = useCallback((texto) => {
    try {
      const url = new URL(texto, window.location.origin)
      const match = url.pathname.match(/\/equipamento\/([0-9a-f-]{36})\/?$/i)
      if (!match) throw new Error('Este QR Code não pertence a um equipamento cadastrado no Estoque TI V2.')
      pararCamera()
      setAberto(false)
      navigate(`/equipamento/${match[1]}`)
    } catch (e) {
      if (e instanceof TypeError) setErro('O conteúdo lido não é um QR Code de equipamento válido.')
      else setErro(e.message || 'Não foi possível interpretar o QR Code.')
    }
  }, [navigate, pararCamera])

  const iniciarCamera = useCallback(async (selecionada = '') => {
    setErro('')
    setIniciando(true)
    pararCamera()
    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('O acesso à câmera exige HTTPS. Abra o site publicado na Netlify.')
      }

      const permissionStream = await navigator.mediaDevices.getUserMedia({
        video: selecionada ? { deviceId: { exact: selecionada } } : { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      const track = permissionStream.getVideoTracks()[0]
      const preferredDeviceId = track?.getSettings?.().deviceId || ''
      permissionStream.getTracks().forEach(t => t.stop())

      const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput')
      setCameras(devices)
      const rear = devices.find(d => /back|rear|traseira|environment|environment-facing/i.test(d.label))
      const selectedId = selecionada || rear?.deviceId || preferredDeviceId || devices[0]?.deviceId
      if (!selectedId) throw new Error('Nenhuma câmera foi encontrada neste dispositivo.')

      const reader = new BrowserMultiFormatReader()
      readerRef.current = reader
      controlsRef.current = await reader.decodeFromVideoDevice(selectedId, videoRef.current, (result) => {
        if (result) tratarLeitura(result.getText())
      })
      setCameraId(selectedId)
    } catch (e) {
      const message = e?.name === 'NotAllowedError'
        ? 'Permissão da câmera negada. Autorize o acesso nas configurações do navegador.'
        : e?.name === 'NotFoundError'
          ? 'Nenhuma câmera disponível foi encontrada.'
          : e?.name === 'NotReadableError'
            ? 'A câmera está sendo usada por outro aplicativo. Feche os outros aplicativos e tente novamente.'
            : e?.message || 'Não foi possível acessar a câmera.'
      setErro(message)
    } finally {
      setIniciando(false)
    }
  }, [pararCamera, tratarLeitura])

  useEffect(() => {\n    if (aberto) iniciarCamera()\n    else pararCamera()\n  }, [aberto])\n\n  useEffect(() => () => pararCamera(), [pararCamera])

  return <div style={{padding:16,maxWidth:560,margin:'0 auto',display:'grid',gap:14}}>
    <h2 style={{fontSize:20,margin:0,color:'#0F1B3B'}}>Leitor de QR Code</h2>
    <p style={{fontSize:13,color:'#64748b',margin:0}}>Aponte a câmera para a etiqueta do equipamento. O aplicativo identificará o cadastro pelo ID permanente e consultará os dados atuais.</p>
    {erro&&<div role="alert" className="alert alert-error">{erro}</div>}
    <div className="card" style={{padding:18,display:'grid',justifyItems:'center',gap:12}}>
      <div style={{width:64,height:64,borderRadius:16,background:'#e8ebf2',color:'#0F1B3B',display:'grid',placeItems:'center'}}><ScanLine size={30}/></div>
      <b style={{color:'#0F1B3B'}}>Pronto para escanear</b>
      <span style={{fontSize:12,color:'#64748b',textAlign:'center'}}>O QR Code não contém a quantidade. Ele guarda apenas o endereço e o ID do cadastro.</span>
      <button className="btn btn-primary" onClick={()=>{setErro('');setAberto(true)}} disabled={iniciando}>
        <Camera size={17}/> {iniciando?'Iniciando câmera...':'Abrir câmera'}
      </button>
    </div>

    {aberto&&<Modal open={aberto} onClose={()=>{pararCamera();setAberto(false)}} title="Escanear equipamento">
      <div style={{display:'grid',gap:12}}>
        {cameras.length>1&&<label className="form-group"><span className="form-label">Câmera</span><select className="form-control" value={cameraId} onChange={e=>iniciarCamera(e.target.value)}>{cameras.map((c,i)=><option key={c.deviceId} value={c.deviceId}>{c.label||'Câmera '+(i+1)}</option>)}</select></label>}
        <div style={{background:'#0b1424',borderRadius:12,overflow:'hidden',position:'relative',aspectRatio:'4/3'}}>
          <video ref={videoRef} muted playsInline style={{width:'100%',height:'100%',objectFit:'cover'}}/>
          <div style={{position:'absolute',width:'70%',aspectRatio:1,border:'3px solid #60a5fa',borderRadius:16,left:'15%',top:'50%',transform:'translateY(-50%)',pointerEvents:'none'}}/>
        </div>
        {iniciando&&<p role="status" style={{textAlign:'center',fontSize:12,color:'#64748b'}}>Iniciando câmera...</p>}
        {erro&&<div role="alert" className="alert alert-error">{erro}<button type="button" className="btn btn-ghost" onClick={()=>iniciarCamera(cameraId)}>Tentar novamente</button></div>}
        <button className="btn btn-ghost" onClick={()=>{pararCamera();setAberto(false)}}><X size={16}/> Fechar leitor</button>
      </div>
    </Modal>}
  </div>
}
