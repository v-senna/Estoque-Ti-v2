import { SeletorPlanta } from '../../context/PlantaContext'
import { LogOut, Download, CheckCircle } from 'lucide-react'
import { useUsuario } from '../../context/UsuarioContext'
import { usePWAInstall } from '../../hooks/usePWAInstall'

export function Header() {
  const { usuario, sair } = useUsuario()
  const { podeInstalar, instalar, instalado } = usePWAInstall()
  return <header className="header">
    <div className="header-brand">
      <div className="logo-text" aria-label="Cerâmica Carmelo Fior">
        <span className="logo-sub">CERÂMICA</span>
        <span className="logo-main">CARMELO <span>FIOR</span></span>
      </div>
    </div>
    <div className="header-controls">
      {!usuario?.master && <SeletorPlanta />}
      <div className="header-actions">
        {instalado ? <span className="installed-indicator"><CheckCircle size={14}/> Instalado</span>
          : podeInstalar ? <button className="header-install" onClick={instalar} title="Instalar aplicativo"><Download size={15}/><span>Instalar</span></button> : null}
        {usuario && <button id="btn-trocar-usuario" className="header-logout" onClick={sair} title={`Sair de ${usuario.nome}`}>
          <span className="header-username">{usuario.nome}</span>
          <LogOut size={17} aria-hidden="true"/>
          <span className="sr-only">Sair</span>
        </button>}
      </div>
    </div>
  </header>
}
