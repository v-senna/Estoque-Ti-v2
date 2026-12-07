import { useState } from 'react'
import { KeyRound, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useUsuario } from '../context/UsuarioContext'

export default function MinhaConta() {
  const { usuario, sair } = useUsuario()
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [visivel, setVisivel] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const limpar = () => {
    setSenhaAtual('')
    setNovaSenha('')
    setConfirmar('')
  }

  async function alterarSenha(event) {
    event.preventDefault()
    setMensagem('')
    setErro('')
    if (!senhaAtual || novaSenha.length < 12 || novaSenha !== confirmar) {
      setErro('Informe a senha atual, uma nova senha de pelo menos 12 caracteres e a confirmação.')
      return
    }
    if (senhaAtual === novaSenha) {
      setErro('A nova senha deve ser diferente da senha atual.')
      return
    }

    setSalvando(true)
    try {
      // Nunca confiar no e-mail digitado na interface: usar identidade da sessão.
      const { data, error: usuarioErro } = await supabase.auth.getUser()
      if (usuarioErro || !data.user?.email || data.user.id !== usuario?.id) {
        throw new Error('Sessão inválida. Saia e entre novamente.')
      }
      // Revalida a senha atual antes de autorizar a troca.
      const { error: autenticacaoErro } = await supabase.auth.signInWithPassword({
        email: data.user.email,
        password: senhaAtual,
      })
      if (autenticacaoErro) throw new Error('A senha atual não confere.')
      const { error: atualizacaoErro } = await supabase.auth.updateUser({ password: novaSenha })
      if (atualizacaoErro) throw new Error(atualizacaoErro.message || 'Não foi possível atualizar a senha.')
      limpar()
      setMensagem('Senha atualizada. Sua próxima entrada deverá usar a nova senha.')
    } catch (err) {
      setErro(err.message || 'Não foi possível alterar a senha.')
    } finally {
      setSalvando(false)
    }
  }

  return <div style={{ padding:16, maxWidth:560, width:'100%', margin:'0 auto' }}>
    <div className="card" style={{ padding:20, display:'grid', gap:18 }}>
      <div>
        <h1 style={{ fontSize:20, fontWeight:800, margin:'0 0 6px', color:'#0F1B3B' }}>Minha Conta</h1>
        <p style={{ margin:0, color:'#64748b', fontSize:13 }}>Usuário: {usuario?.nome}</p>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8, color:'#0F1B3B' }}>
        <KeyRound size={20}/><h2 style={{ margin:0, fontSize:16 }}>Alterar senha</h2>
      </div>
      <p style={{ margin:0, color:'#64748b', fontSize:13 }}>
        Para sua segurança, confirme sua senha atual antes de definir uma nova senha.
      </p>
      <form onSubmit={alterarSenha} style={{ display:'grid', gap:14 }}>
        <label style={{ display:'grid', gap:6, fontSize:13, fontWeight:600 }}>
          Senha atual
          <input className="form-control" type={visivel?'text':'password'}
            autoComplete="current-password" value={senhaAtual}
            onChange={e=>setSenhaAtual(e.target.value)} required/>
        </label>
        <label style={{ display:'grid', gap:6, fontSize:13, fontWeight:600 }}>
          Nova senha
          <input className="form-control" type={visivel?'text':'password'}
            autoComplete="new-password" minLength={12} value={novaSenha}
            onChange={e=>setNovaSenha(e.target.value)} required/>
          <span style={{fontSize:11,color:'#64748b',fontWeight:400}}>Use pelo menos 12 caracteres.</span>
        </label>
        <label style={{ display:'grid', gap:6, fontSize:13, fontWeight:600 }}>
          Confirmar nova senha
          <input className="form-control" type={visivel?'text':'password'}
            autoComplete="new-password" minLength={12} value={confirmar}
            onChange={e=>setConfirmar(e.target.value)} required/>
        </label>
        <label style={{ display:'flex', gap:8, alignItems:'center', fontSize:13 }}>
          <input type="checkbox" checked={visivel} onChange={e=>setVisivel(e.target.checked)}/>
          Mostrar senhas
        </label>
        {erro && <p role="alert" style={{margin:0,color:'#b91c1c',fontSize:13}}>{erro}</p>}
        {mensagem && <p role="status" style={{margin:0,color:'#166534',fontSize:13,display:'flex',alignItems:'center',gap:7}}>
          <ShieldCheck size={16}/>{mensagem}
        </p>}
        <button className="btn btn-primary" type="submit"
          disabled={salvando || !senhaAtual || novaSenha.length<12 || novaSenha!==confirmar || novaSenha===senhaAtual}>
          {salvando?'Atualizando...':'Salvar nova senha'}
        </button>
      </form>
      <button className="btn btn-ghost" type="button" onClick={sair}>Sair da conta</button>
    </div>
  </div>
}
