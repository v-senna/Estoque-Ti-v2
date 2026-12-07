import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { isDemo } from '../lib/constants'

const DEMO_USER = {
  id: 'demo-administrador-v2',
  nome: 'Administrador de Testes',
  email: 'admin.teste@laboratorio.local',
  master: false,
  plantas: ['01', '03', '05', '33', '35'],
  senhaPendente: false,
}

export function useUsuarioAtual() {
  const [usuario,setUsuario] = useState(null)
  const [carregandoSessao,setCarregandoSessao] = useState(true)

  const carregarPerfil = useCallback(async (user) => {
    const { data: perfil, error } = await supabase
      .from('usuarios')
      .select('nome, username, perfil, ativo')
      .eq('id', user.id)
      .single()
    if (error || !perfil || !perfil.ativo) throw new Error('Usuário não autorizado no ambiente V2.')
    const { data: vinculos, error: vinculoError } = await supabase
      .from('usuario_plantas')
      .select('plantas(codigo)')
      .eq('usuario_id', user.id)
    if (vinculoError) throw new Error('Não foi possível carregar as plantas permitidas.')
    const plantas = (vinculos || []).map(v => v.plantas?.codigo).filter(Boolean)
    const conta = {
      id: user.id,
      nome: perfil.username || perfil.nome,
      email: user.email,
      master: perfil.perfil === 'master',
      plantas,
      senhaPendente: false,
    }
    if (!conta.master && !plantas.length) throw new Error('Usuário sem planta autorizada.')
    setUsuario(conta)
    return conta
  }, [])

  useEffect(() => {
    if (isDemo()) {
      setUsuario(DEMO_USER)
      setCarregandoSessao(false)
      return
    }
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
    if (isDemo()) {
      const conta = { ...DEMO_USER, nome: entrada.trim() || DEMO_USER.nome }
      setUsuario(conta)
      return conta.plantas
    }
    const email=entrada.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.')
    let resultado
    try { resultado = await supabase.auth.signInWithPassword({email,password:senha}) }
    catch { throw new Error('Falha de conexão com o Supabase V2. Confira URL e chave pública do projeto de homologação.') }
    const { data,error } = resultado
    if (error) {
      if (error.code === 'email_not_confirmed') throw new Error('E-mail não confirmado no Supabase.')
      if (error.code === 'invalid_credentials') throw new Error('E-mail ou senha incorretos.')
      throw new Error(error.message || 'Não foi possível autenticar.')
    }
    const conta=await carregarPerfil(data.user)
    return conta.plantas
  }, [carregarPerfil])

  const concluirTroca = useCallback(async () => {
    if (isDemo()) return
    const {data,error} = await supabase.auth.getUser()
    if(error || !data.user) throw new Error('Sessão expirada.')
    await carregarPerfil(data.user)
  },[carregarPerfil])

  const sair=useCallback(async()=>{
    if (!isDemo()) await supabase.auth.signOut()
    setUsuario(null)
  },[])
  return {usuario,identificado:!!usuario,identificar,sair,carregandoSessao,concluirTroca}
}
