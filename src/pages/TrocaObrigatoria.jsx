import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useUsuario } from '../context/UsuarioContext'

export default function TrocaObrigatoria() {
  const { concluirTroca, sair } = useUsuario()
  const [senhaProvisoria,setSenhaProvisoria] = useState('')
  const [senha,setSenha] = useState('')
  const [confirmacao,setConfirmacao] = useState('')
  const [carregando,setCarregando] = useState(false)
  const [erro,setErro] = useState('')
  async function salvar(e) {
    e.preventDefault();setErro('')
    if(!senhaProvisoria || senha.length<12 || senha!==confirmacao || senha===senhaProvisoria) {setErro('Informe a senha provisória atual e uma nova senha diferente, com pelo menos 12 caracteres.');return}
    setCarregando(true)
    try {
      const {data,error} = await supabase.functions.invoke('master-usuarios',{body:{action:'trocar_senha',current_password:senhaProvisoria,password:senha}})
      if(error) {
        const detalhe=await error.context?.json?.().catch(()=>null)
        throw new Error(detalhe?.error || error.message)
      }
      if(data?.error) throw new Error(data.error)
      setSenhaProvisoria('');setSenha('');setConfirmacao('')
      await concluirTroca()
    } catch(err) {setErro(err.message || 'Não foi possível alterar a senha.')}
    finally {setCarregando(false)}
  }
  return <div style={{minHeight:'100dvh',background:'linear-gradient(135deg,#0F1B3B,#1a2d5a)',display:'grid',placeItems:'center',padding:20}}>
    <form onSubmit={salvar} style={{width:'100%',maxWidth:420,padding:26,background:'white',borderRadius:18,display:'grid',gap:14}}>
      <KeyRound color="#0f1b3b" size={32}/>
      <h1 style={{fontSize:22,margin:0}}>Crie sua senha pessoal</h1>
      <p style={{color:'#64748b',fontSize:13,margin:0}}>Você entrou com uma senha temporária fornecida pelo Master. Para continuar, defina uma nova senha que só você conhecerá.</p>
      <label style={{display:'grid',gap:6,fontSize:13}}>Senha provisória fornecida pelo Master
        <input className="form-control" type="password" autoComplete="current-password" required
          value={senhaProvisoria} onChange={e=>setSenhaProvisoria(e.target.value)}/>
      </label>
      <label style={{display:'grid',gap:6,fontSize:13}}>Nova senha
        <input className="form-control" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={senha} onChange={e=>setSenha(e.target.value)}/>
      </label>
      <label style={{display:'grid',gap:6,fontSize:13}}>Confirmar nova senha
        <input className="form-control" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmacao} onChange={e=>setConfirmacao(e.target.value)}/>
      </label>
      {erro&&<p role="alert" style={{margin:0,color:'#b91c1c',fontSize:13}}>{erro}</p>}
      <button className="btn btn-primary" disabled={carregando||!senhaProvisoria||senha.length<12||senha!==confirmacao||senha===senhaProvisoria} type="submit">{carregando?'Salvando...':'Salvar senha e acessar'}</button>
      <button className="btn btn-secondary" type="button" onClick={sair}>Sair</button>
    </form>
  </div>
}
