import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Package } from 'lucide-react'
import { PLANTAS, demoPlanta } from '../lib/plantas'
import { supabase } from '../lib/supabase'
import { isDemo, calcStatus, statusLabel } from '../lib/constants'

export default function ConsultaQRCode() {
  const { qrCodeId } = useParams()
  const [equipamento, setEquipamento] = useState(null)
  const [plantaCodigo, setPlantaCodigo] = useState('')
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  async function carregar() {
    setLoading(true)
    setErro('')
    try {
      let encontrado = null
      if (isDemo()) {
        for (const p of PLANTAS) {
          const item = demoPlanta(p.codigo).equipamentos.find(e => e.id === qrCodeId)
          if (item) { encontrado = item; setPlantaCodigo(p.codigo); break }
        }
      } else {
        const { data, error } = await supabase.from('equipamentos')
          .select('*')
          .eq('id', qrCodeId)
          .maybeSingle()
        if (error) throw error
        encontrado = data
        if (data?.planta_id) setPlantaCodigo(String(data.planta_id))
      }
      if (!encontrado) throw new Error('Não encontramos um equipamento com este QR Code ou você não tem permissão para consultá-lo.')
      setEquipamento(encontrado)
    } catch (e) {
      setErro(e.message || 'Falha ao consultar o equipamento.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { carregar() }, [qrCodeId])

  useEffect(() => {
    if (!isDemo()) return
    const sincronizarOutraAba = event => {
      if (!event.key?.startsWith('estoque-ti-v2-demo-') || !event.newValue) return
      try {
        const dados = JSON.parse(event.newValue)
        const item = dados.equipamentos?.find(e => e.id === qrCodeId)
        if (item) {
          setEquipamento(item)
          setPlantaCodigo(item.planta_id)
        }
      } catch (error) {
        console.warn('[V2 demo] Não foi possível sincronizar a ficha:', error)
      }
    }
    window.addEventListener('storage', sincronizarOutraAba)
    return () => window.removeEventListener('storage', sincronizarOutraAba)
  }, [qrCodeId])

  useEffect(() => {
    if (isDemo() || !qrCodeId || !plantaCodigo) return
    const channel = supabase.channel('equipamento-qr-' + qrCodeId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'equipamentos', filter: 'id=eq.' + qrCodeId }, payload => {
        if (payload.new) setEquipamento(payload.new)
        else carregar()
      }).subscribe()
    const refresh = () => { if (document.visibilityState === 'visible') carregar() }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      supabase.removeChannel(channel)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [qrCodeId, plantaCodigo])

  const quantidade = equipamento?.estoque_atual ?? equipamento?.quantidade ?? 0
  const minimo = equipamento?.estoque_minimo ?? 0
  const foto = equipamento?.foto_data_url || equipamento?.foto_url || ''
  const nomePlanta = PLANTAS.find(p => p.codigo === String(equipamento?.planta_id || plantaCodigo))?.nome || plantaCodigo
  const status = calcStatus(quantidade, minimo)

  if (loading) return <div style={{padding:20}}>Consultando cadastro no estoque...</div>
  if (erro) return <div style={{padding:16,maxWidth:520,margin:'0 auto'}}><div className="alert alert-error">{erro}</div><Link className="btn btn-outline" to="/equipamentos" style={{marginTop:12}}><ArrowLeft size={15}/> Voltar</Link></div>

  return <div style={{padding:16,maxWidth:560,margin:'0 auto',display:'grid',gap:14}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <div><div style={{fontSize:11,color:'#64748b'}}>FICHA DO EQUIPAMENTO</div><h2 style={{margin:'4px 0',fontSize:20,color:'#0F1B3B'}}>{equipamento.nome}</h2></div>
      <button className="btn btn-ghost" onClick={carregar} title="Atualizar dados"><RefreshCw size={16}/></button>
    </div>
    <div className="card" style={{padding:16,display:'grid',gap:12}}>
      {foto ? <img src={foto} alt={equipamento.nome} style={{width:'100%',maxHeight:240,objectFit:'contain',borderRadius:10,background:'#f8fafc'}}/> : <div style={{height:140,display:'grid',placeItems:'center',background:'#f8fafc',borderRadius:10,color:'#94a3b8'}}><Package size={42}/><span style={{fontSize:12}}>Sem foto cadastrada</span></div>}
      <div><strong>{equipamento.codigo}</strong><span style={{color:'#64748b'}}> · {equipamento.categoria || equipamento.grupo || 'Sem grupo'}</span></div>
      <div style={{fontSize:12,color:'#64748b'}}>Planta: {nomePlanta} · {equipamento.ativo === false ? 'Inativo' : 'Ativo'}</div>
      <div style={{borderRadius:12,background:'#f8fafc',padding:16,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
        <div><div style={{fontSize:11,color:'#64748b',fontWeight:700,textTransform:'uppercase'}}>Quantidade atual no estoque</div><div style={{fontSize:34,fontWeight:800,color:'#0F1B3B'}}>{quantidade} <span style={{fontSize:15}}>{equipamento.unidade_medida || equipamento.unidade || 'UN'}</span></div><small style={{color:'#64748b'}}>Estoque mínimo: {minimo}</small></div>
        <span className={`badge badge-${status}`}>{statusLabel(status)}</span>
      </div>
      <div style={{fontSize:11,color:'#64748b',display:'flex',gap:7,alignItems:'center'}}><RefreshCw size={14}/> Consulta feita diretamente no cadastro atual. A etiqueta não armazena a quantidade.</div>
    </div>
    <Link to="/equipamentos" className="btn btn-outline"><ArrowLeft size={15}/> Voltar aos equipamentos</Link>
  </div>
}
