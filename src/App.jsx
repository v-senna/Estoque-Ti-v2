import { PlantaProvider,usePlanta } from './context/PlantaContext'
import { BrowserRouter,Routes,Route,useLocation } from 'react-router-dom'
import { UsuarioProvider,useUsuario } from './context/UsuarioContext'
import { Header } from './components/layout/Header'
import { BottomNav } from './components/layout/BottomNav'
import Dashboard from './pages/Dashboard'
import Equipamentos from './pages/Equipamentos'
import CadastroEquipamento from './pages/CadastroEquipamento'
import Movimentacao from './pages/Movimentacao'
import Relatorios from './pages/Relatorios'
import Identificacao from './pages/Identificacao'
import MinhaConta from './pages/MinhaConta'
import AdminUsuarios from './pages/AdminUsuarios'
import TrocaObrigatoria from './pages/TrocaObrigatoria'
import LeitorQR from './pages/LeitorQR'
import ConsultaQRCode from './pages/ConsultaQRCode'

function AppShell() {
  const location = useLocation()
  const {identificado,carregandoSessao,usuario}=useUsuario()
  const {planta}=usePlanta()

  // A ficha do QR é pública para permitir leitura pela câmera nativa do celular,
  // sem exigir login ou instalação do PWA. No modo demo, mostra os registros-semente.
  if (/^\\/equipamento\\/[0-9a-f-]{36}\\/?$/i.test(location.pathname)) {
    return <ConsultaQRCode/>
  }

  if(carregandoSessao) return <div style={{padding:32}}>Verificando sessão...</div>
  if(!identificado) return <Identificacao/>
  if(usuario?.senhaPendente) return <TrocaObrigatoria/>
  if(usuario?.master) return <div className="app-shell"><Header/><main className="main-content"><Routes>
    <Route path="/minha-conta" element={<MinhaConta/>}/>
    <Route path="/leitor-qr" element={<LeitorQR/>}/>
    <Route path="/equipamento/:qrCodeId" element={<ConsultaQRCode/>}/>
    <Route path="*" element={<AdminUsuarios/>}/>
  </Routes></main><BottomNav/></div>
  if(!planta) return <div style={{padding:32}}>Nenhuma planta autorizada.</div>
  return <div className="app-shell">
    <Header/>
    <main key={planta} className="main-content"><Routes>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/equipamentos" element={<Equipamentos/>}/>
      <Route path="/cadastro" element={<CadastroEquipamento/>}/>
      <Route path="/movimentacao" element={<Movimentacao/>}/>
      <Route path="/relatorios" element={<Relatorios/>}/>
      <Route path="/leitor-qr" element={<LeitorQR/>}/>
      <Route path="/equipamento/:qrCodeId" element={<ConsultaQRCode/>}/>
      <Route path="/minha-conta" element={<MinhaConta/>}/>
    </Routes></main>
    <BottomNav/>
  </div>
}
export default function App() {
 return <UsuarioProvider><PlantaProvider><BrowserRouter><AppShell/></BrowserRouter></PlantaProvider></UsuarioProvider>
}
