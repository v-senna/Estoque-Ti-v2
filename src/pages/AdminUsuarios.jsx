import { useEffect, useState } from 'react'
import { RefreshCw, KeyRound, ShieldCheck, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useUsuario } from '../context/UsuarioContext'

async function chamarMaster(body) {
  const { data: sessao, error: erroSessao } = await supabase.auth.getSession()
  if (erroSessao || !sessao.session?.access_token) {
    throw new Error('Sua sessão expirou. Saia e entre novamente com a conta Master.')
  }

  const { data, error } = await supabase.functions.invoke('master-usuarios', {
    body,
    headers: { Authorization: `Bearer ${sessao.session.access_token}` },
  })
  if (error) {
    let details = null
    try { details = await error.context?.json?.() } catch {}
    const status = error.context?.status
    if (status === 404) throw new Error('A função master-usuarios não foi encontrada no Supabase. Publique a Edge Function com esse nome exato.')
    if (status === 401 || status === 403) throw new Error(details?.error || 'Sua conta não tem permissão. Confira a sessão e a tabela administradores_master.')
    if (status) throw new Error(details?.error || `A função retornou erro HTTP ${status}. Verifique Edge Functions → Logs.`)
    throw new Error('Falha de rede ou bloqueio CORS na Edge Function master-usuarios. Abra DevTools → Console e Network, verifique a chamada /functions/v1/master-usuarios e confirme o código atualizado da função no Supabase.')
  }
  if (data?.error) throw new Error(data.error)
  return data
}

export default function AdminUsuarios() {
  const { usuario } = useUsuario()
  const [usuarios,setUsuarios] = useState([])
  const [busca,setBusca] = useState('')
  const [selecionado,setSelecionado] = useState('')
  const [senha,setSenha] = useState('')
  const [confirmar,setConfirmar] = useState('')
  const [mostrarSenha,setMostrarSenha] = useState(false)
  const [carregando,setCarregando] = useState(false)
  const [carregado,setCarregado] = useState(false)
  const [processando,setProcessando] = useState(false)
  const [erro,setErro] = useState('')
  const [mensagem,setMensagem] = useState('')

  async function carregar() {
    setCarregando(true);setErro('');setMensagem('')
    try {
      const data = await chamarMaster({action:'listar'})
      setUsuarios(data.usuarios || [])
      setCarregado(true)
    } catch(e) {setErro(e.message);setCarregado(false)}
    finally {setCarregando(false)}
  }
  useEffect(()=>{if(usuario?.master) carregar()},[usuario?.master])

  const selecionadoInfo=usuarios.find(u=>u.id===selecionado)
  const encontrados=usuarios.filter(u=>
    (u.username+' '+u.email).toLowerCase().includes(busca.toLowerCase()))

  async function definirSenha(e) {
    e.preventDefault()
    setErro('');setMensagem('')
    if(!selecionadoInfo) {setErro('Selecione primeiro um funcionário.');return}
    if(senha.length<12 || senha.length>128 || !/[a-z]/.test(senha) || !/[A-Z]/.test(senha) || !/[0-9]/.test(senha)) {
      setErro('Use de 12 a 128 caracteres, incluindo letras maiúsculas, minúsculas e números.');return
    }
    if(senha!==confirmar) {setErro('A confirmação da senha provisória não confere.');return}
    if(!window.confirm(`Definir uma nova senha provisória para ${selecionadoInfo.username}? A senha anterior deixará de funcionar e a troca será obrigatória no próximo acesso.`)) return
    setProcessando(true)
    try {
      await chamarMaster({action:'redefinir',user_id:selecionadoInfo.id,temporary_password:senha})
      setMensagem(`Senha provisória definida para ${selecionadoInfo.username}. Entregue-a pessoalmente por um canal privado. No próximo acesso, o funcionário deverá criar sua senha definitiva.`)
      setUsuarios(prev=>prev.map(u=>u.id===selecionadoInfo.id?{...u,pendente:true}:u))
      setSenha('');setConfirmar('');setMostrarSenha(false)
    }catch(e){setErro(e.message)}
    finally{setProcessando(false)}
  }

  if (!usuario?.master) return <p role="alert">Acesso restrito ao administrador Master.</p>

  return <section style={{padding:16,maxWidth:860,margin:'0 auto',width:'100%',display:'grid',gap:16}}>
    <header style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
      <div>
        <h1 style={{fontSize:22,margin:'0 0 5px'}}>Administração de usuários</h1>
        <p style={{color:'#64748b',fontSize:13,margin:0}}>Selecione um funcionário, defina a senha provisória e exija a troca no primeiro acesso.</p>
      </div>
      <button className="btn btn-secondary" type="button" onClick={carregar} disabled={carregando}>
        <RefreshCw size={16}/>{carregando?'Carregando...':'Atualizar usuários'}
      </button>
    </header>

    {erro&&<div role="alert" className="alert alert-error" style={{display:'grid',gap:8}}>
      <strong>{erro}</strong>
      <small>Para problemas de conexão: Supabase → Edge Functions → master-usuarios → Logs. A função precisa estar publicada no mesmo projeto configurado no Netlify.</small>
    </div>}
    {mensagem&&<div role="status" className="alert alert-success"><ShieldCheck size={18}/>{mensagem}</div>}

    <div className="card" style={{padding:18,display:'grid',gap:12}}>
      <h2 style={{fontSize:17,margin:0}}>Selecione um funcionário</h2>
      <label style={{position:'relative',display:'block'}}>
        <Search size={17} style={{position:'absolute',left:11,top:'50%',transform:'translateY(-50%)',color:'#64748b'}}/>
        <input className="form-control" style={{paddingLeft:38}}
          aria-label="Buscar funcionário por nome ou e-mail"
          value={busca} onChange={e=>setBusca(e.target.value)}
          placeholder="Buscar por nome ou e-mail"/>
      </label>
      {carregando&&<p role="status" style={{fontSize:13,color:'#64748b'}}>Carregando funcionários...</p>}
      {carregado&&<p style={{margin:0,fontSize:12,color:'#64748b'}}>{encontrados.length} de {usuarios.length} funcionários</p>}
      <div role="list" aria-label="Funcionários autorizados" style={{display:'grid',gap:8,maxHeight:400,overflowY:'auto'}}>
        {encontrados.map(u=><div key={u.id} role="listitem">
          <button type="button" aria-pressed={u.id===selecionado}
            onClick={()=>{setSelecionado(u.id);setSenha('');setConfirmar('');setErro('');setMensagem('')}}
            style={{width:'100%',cursor:'pointer',textAlign:'left',display:'flex',alignItems:'center',
              justifyContent:'space-between',gap:12,flexWrap:'wrap',border:u.id===selecionado?'2px solid #2563eb':'1px solid #e2e8f0',
              background:u.id===selecionado?'#eff6ff':'#fff',borderRadius:10,padding:'12px 14px',color:'#0f172a'}}>
            <span style={{minWidth:0,display:'grid',gap:4,flex:'1 1 170px'}}>
              <strong>{u.username}</strong>
              <span style={{fontSize:12,overflowWrap:'anywhere'}}>{u.email}</span>
              <span style={{fontSize:12,color:'#64748b'}}>Plantas: {(u.plantas||[]).join(', ')}</span>
            </span>
            <span style={{display:'grid',gap:5,textAlign:'right',fontSize:12}}>
              <span style={{color:u.pendente?'#92400e':'#166534'}}>{u.pendente?'Troca pendente':'Ativo'}</span>
              <span style={{color:'#2563eb',fontWeight:700}}>{u.id===selecionado?'Selecionado':'Selecionar'}</span>
            </span>
          </button>
        </div>)}
      </div>
      {carregado&&!usuarios.length&&<p style={{fontSize:13,color:'#64748b'}}>Nenhum funcionário vinculado a usuarios_permitidos.</p>}
      {carregado&&usuarios.length>0&&!encontrados.length&&<p style={{fontSize:13,color:'#64748b'}}>Nenhum usuário corresponde à busca.</p>}
      {!carregado&&!carregando&&<p style={{fontSize:13,color:'#64748b',margin:0}}>
        Não foi possível carregar a lista. Clique em "Atualizar usuários" após corrigir a conexão com a Edge Function.
      </p>}
    </div>

    {selecionadoInfo&&<div className="card" style={{padding:20,display:'grid',gap:14}}>
      <h2 style={{margin:0,fontSize:17}}>Alterar senha de {selecionadoInfo.username}</h2>
      <div style={{padding:12,background:'#f1f5f9',borderRadius:10,display:'grid',gap:4,fontSize:13}}>
        <strong>{selecionadoInfo.username}</strong>
        <span>{selecionadoInfo.email}</span>
        <span>Plantas: {(selecionadoInfo.plantas||[]).join(', ')}</span>
        <span>{selecionadoInfo.pendente?'Troca de senha pendente':'Sem troca pendente'}</span>
      </div>
      <form onSubmit={definirSenha} style={{display:'grid',gap:14}}>
        <label style={{display:'grid',gap:6,fontSize:13,fontWeight:600}}>
          Nova senha provisória
          <input className="form-control" type={mostrarSenha?'text':'password'}
            value={senha} onChange={e=>setSenha(e.target.value)}
            autoComplete="new-password" minLength={12} maxLength={128} required/>
        </label>
        <label style={{display:'grid',gap:6,fontSize:13,fontWeight:600}}>
          Confirmar senha provisória
          <input className="form-control" type={mostrarSenha?'text':'password'}
            value={confirmar} onChange={e=>setConfirmar(e.target.value)}
            autoComplete="new-password" minLength={12} maxLength={128} required/>
        </label>
        <label style={{fontSize:13,display:'flex',alignItems:'center',gap:8}}>
          <input type="checkbox" checked={mostrarSenha} onChange={e=>setMostrarSenha(e.target.checked)}/>
          Mostrar senha durante a definição
        </label>
        <p style={{fontSize:12,color:'#64748b',margin:0}}>
          A senha provisória deve ter pelo menos 12 caracteres, letras maiúsculas, minúsculas e números.
          Ela substitui a senha anterior e o usuário será obrigado a criar uma senha definitiva no próximo acesso.
        </p>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <button className="btn btn-primary" type="submit"
            disabled={processando||senha.length<12||senha!==confirmar}>
            <KeyRound size={16}/>{processando?'Salvando...':'Definir senha provisória'}
          </button>
          <button className="btn btn-secondary" type="button" onClick={()=>{
            setSelecionado('');setSenha('');setConfirmar('');setMensagem('');setErro('')
          }}>Cancelar seleção</button>
        </div>
      </form>
    </div>}
  </section>
}
