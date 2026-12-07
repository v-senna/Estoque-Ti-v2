import { PlantaProvider,usePlanta } from './context/PlantaContext'
import { BrowserRouter,Routes,Route } from 'react-router-dom'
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
import { isDemo } from './lib/constants'

function AppShell() {
  const {identificado,carregandoSessao,usuario}=useUsuario()
  const {planta}=usePlanta()
  if(isDemo()) return <div style={{padding:32}}>Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para habilitar o acesso seguro.</div>
  if(carregandoSessao) return <div style={{padding:32}}>Verificando sessão...</div>
  if(!identificado) return <Identificacao/>
  if(usuario?.senhaPendente) return <TrocaObrigatoria/>
  if(usuario?.master) return <div className="app-shell"><Header/><main className="main-content"><Routes>
    <Route path="/minha-conta" element={<MinhaConta/>}/>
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
      <Route path="/minha-conta" element={<MinhaConta/>}/>
    </Routes></main>
    <BottomNav/>
  </div>
}
export default function App() {
 return <UsuarioProvider><PlantaProvider><BrowserRouter><AppShell/></BrowserRouter></PlantaProvider></UsuarioProvider>
}
