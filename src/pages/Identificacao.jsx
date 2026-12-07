import { useState } from 'react'
import { LockKeyhole, LogIn, Loader2, User } from 'lucide-react'
import { useUsuario } from '../context/UsuarioContext'
import { usePlanta } from '../context/PlantaContext'
import { PLANTAS } from '../lib/plantas'

export default function Identificacao() {
  const { identificar } = useUsuario()
  const { selecionar } = usePlanta()
  const [nome,setNome]=useState('')
  const [senha,setSenha]=useState('')
  const [carregando,setCarregando]=useState(false)
  const [erro,setErro]=useState('')
  const entrar=async (e)=>{
    e.preventDefault()
    setCarregando(true);setErro('')
    try {
      const plantas=await identificar(nome,senha)
      selecionar(PLANTAS.find(p=>plantas.includes(p.codigo))?.codigo || '')
    } catch(err) {setErro(err.message || 'Não foi possível acessar o sistema.')}
    finally {setCarregando(false)}
  }
  return <div style={{minHeight:'100dvh',display:'grid',placeItems:'center',padding:20,background:'linear-gradient(135deg,#0F1B3B,#1a2d5a)',fontFamily:"'Montserrat',sans-serif"}}>
    <form onSubmit={entrar} style={{width:'100%',maxWidth:400,display:'grid',gap:18,padding:30,borderRadius:20,background:'rgba(255,255,255,.07)',color:'white',border:'1px solid rgba(255,255,255,.2)'}}>
      <h1 style={{fontSize:22,margin:0}}>Gestão de Equipamentos T.I.</h1>
      <p style={{fontSize:13,opacity:.8,margin:0}}>Carmelo Fior — acesso restrito a usuários autorizados</p>
      <label style={{display:'grid',gap:8,fontSize:13}}><span><User size={14}/> E-mail</span>
        <input className="form-control" required type="email" autoComplete="email" value={nome} onChange={e=>setNome(e.target.value)} placeholder="seu.email@empresa.com"/>
      </label>
      <label style={{display:'grid',gap:8,fontSize:13}}><span><LockKeyhole size={14}/> Senha</span>
        <input className="form-control" required type="password" autoComplete="current-password" value={senha} onChange={e=>setSenha(e.target.value)} placeholder="Sua senha"/>
      </label>
      {erro && <p role="alert" style={{color:'#fecaca',fontSize:13,margin:0}}>{erro}</p>}
      <button className="btn btn-primary" disabled={!nome.trim()||!senha||carregando} type="submit">
        {carregando?<><Loader2 size={16}/> Validando...</>:<><LogIn size={16}/> Entrar</>}
      </button>
      <small style={{opacity:.6}}>O cadastro de novas contas é feito exclusivamente pelo administrador.</small>
    </form>
  </div>
}
