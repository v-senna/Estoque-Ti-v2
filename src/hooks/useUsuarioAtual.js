import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useUsuarioAtual() {
  const [usuario,setUsuario] = useState(null)
  const [carregandoSessao,setCarregandoSessao] = useState(true)

  const carregarPerfil = useCallback(async (user) => {
    const { data: master, error: masterError } = await supabase.rpc('sou_master')
    if (masterError) throw new Error('Não foi possível verificar sua autorização. Confira a migração Master no Supabase.')
    if (master === true) {
      const conta = { id: user.id, nome: 'Administrador Master', email: user.email, master: true, plantas: [], senhaPendente: false }
      setUsuario(conta)
      return conta
    }
    const { data: perfil, error: perfilError } = await supabase.from('usuarios_permitidos')
      .select('username,plantas').eq('user_id',user.id).single()
    if (perfilError || !perfil?.plantas?.length) {
      await supabase.auth.signOut()
      throw new Error('Seu usuário não está autorizado a acessar o sistema.')
    }
    const { data: pendente, error: pendenteError } = await supabase.rpc('minha_senha_pendente')
    if (pendenteError) throw new Error('Não foi possível verificar a situação da sua senha.')
    const conta = {
      id:user.id, nome:perfil.username, email:user.email, master:false,
      plantas:perfil.plantas, senhaPendente:pendente===true,
    }
    setUsuario(conta)
    return conta
  }, [])

  useEffect(() => {
    let ativo = true
    supabase.auth.getUser().then(async ({data,error}) => {
      if (!ativo) return
      if (error || !data.user) { setUsuario(null); return }
      try { await carregarPerfil(data.user) }
      catch { if (ativo) { setUsuario(null); await supabase.auth.signOut() } }
    }).catch(() => { if(ativo) setUsuario(null) }).finally(() => { if(ativo) setCarregandoSessao(false) })
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session) => {
      if (event==='SIGNED_OUT' || !session) { setUsuario(null);setCarregandoSessao(false) }
    })
    return () => { ativo=false;subscription.unsubscribe() }
  }, [carregarPerfil])

  const identificar = useCallback(async (entrada,senha) => {
    const email=entrada.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.')
    let resultado
    try {
      resultado = await supabase.auth.signInWithPassword({email,password:senha})
    } catch (err) {
      throw new Error('Falha de conexão com o Supabase. Confira a URL do projeto no Netlify, a rede e o Console do navegador.')
    }
    const { data,error } = resultado
    if (error) {
      if (error.code === 'email_not_confirmed') throw new Error('E-mail não confirmado no Supabase.')
      if (error.code === 'invalid_credentials') throw new Error('E-mail ou senha incorretos. Solicite uma senha temporária ao Master.')
      if (/fetch failed|failed to fetch|network|cors/i.test(error.message || '')) throw new Error('Não foi possível conectar ao Supabase. Confira URL, rede e bloqueios CORS no navegador.')
      throw new Error(error.message || 'Não foi possível autenticar.')
    }
    try {
      const conta=await carregarPerfil(data.user)
      return conta.plantas
    } catch(err) {
      setUsuario(null)
      await supabase.auth.signOut()
      throw err
    }
  }, [carregarPerfil])
  const concluirTroca = useCallback(async () => {
    const {data,error} = await supabase.auth.getUser()
    if(error || !data.user) throw new Error('Sessão expirada.')
    await carregarPerfil(data.user)
  },[carregarPerfil])
  const sair=useCallback(async()=>{await supabase.auth.signOut();setUsuario(null)},[])
  return {usuario,identificado:!!usuario,identificar,sair,carregandoSessao,concluirTroca}
}
