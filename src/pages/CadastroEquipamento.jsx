import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { EquipamentoQRCode } from '../components/equipamentos/EquipamentoQRCode'
import { usePlanta } from '../context/PlantaContext'
import { PLANTAS } from '../lib/plantas'
import { Link, useSearchParams } from 'react-router-dom'
import { useEquipamentos } from '../hooks/useEquipamentos'
import { CATEGORIAS } from '../lib/constants'

const NOVO = {codigo:'',nome:'',descricao:'',categoria:'Outro',unidade_medida:'UN',ativo:true,estoque_atual:0,estoque_minimo:0,foto_data_url:''}
const UNIDADES = [
  {valor:'UN',label:'UN — Unidade'},
  {valor:'M',label:'M — Metro'},
  {valor:'M²',label:'M² — Metro quadrado'},
  {valor:'KG',label:'KG — Quilograma'},
  {valor:'L',label:'L — Litro'},
  {valor:'CX',label:'CX — Caixa'},
  {valor:'PCT',label:'PCT — Pacote'},
  {valor:'PAR',label:'PAR — Par'},
]

export default function CadastroEquipamento() {
  const navigate = useNavigate()
  const { planta } = usePlanta()
  const [params] = useSearchParams()
  const id = params.get('editar')
  const { equipamentos, loading, criarEquipamento, atualizarEquipamento } = useEquipamentos()
  const atual = id ? equipamentos.find(e=>e.id===id) : null
  const [form,setForm] = useState(NOVO)
  const [erro,setErro] = useState('')
  const [sucesso,setSucesso] = useState('')
  const [salvando,setSalvando] = useState(false)

  useEffect(()=>{
    setErro('');setSucesso('')
    if (id && atual) {
      setForm({
        codigo:atual.codigo||'',nome:atual.nome||'',descricao:atual.descricao||'',
        categoria:atual.categoria||'Outro',unidade_medida:atual.unidade_medida||'UN',
        ativo:atual.ativo!==false,estoque_atual:atual.estoque_atual??0,
        estoque_minimo:atual.estoque_minimo??0,
        foto_data_url:atual.foto_data_url||atual.foto_url||'',
      })
    } else if(!id) setForm({...NOVO})
  },[id,atual?.id])

  function alterar(key,value) {setForm(v=>({...v,[key]:value}))}
  function carregarFoto(file) {
    if (!file) return
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
      setErro('Selecione uma imagem JPG, PNG ou WEBP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErro('A foto original deve ter até 5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const imagem = new Image()
      imagem.onload = () => {
        const max = 1100
        const escala = Math.min(1, max / Math.max(imagem.width, imagem.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(imagem.width * escala))
        canvas.height = Math.max(1, Math.round(imagem.height * escala))
        const contexto = canvas.getContext('2d')
        if (!contexto) { setErro('Não foi possível processar a foto.'); return }
        contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height)
        alterar('foto_data_url', canvas.toDataURL('image/jpeg', 0.72))
      }
      imagem.onerror = () => setErro('O arquivo de imagem não pôde ser aberto.')
      imagem.src = String(reader.result || '')
    }
    reader.onerror = () => setErro('Não foi possível ler a foto selecionada.')
    reader.readAsDataURL(file)
  }

  async function salvar(e) {
    e.preventDefault()
    setErro('');setSucesso('')
    if (!form.codigo.trim() || !form.nome.trim()) {
      setErro('Referência e descrição são obrigatórias.');return
    }
    const medida=form.unidade_medida.trim().toUpperCase()
    if(!medida || medida.length>12) {setErro('Informe uma U.M. com até 12 caracteres.');return}
    setSalvando(true)
    try {
      const dados={...form,codigo:form.codigo.trim().toUpperCase(),nome:form.nome.trim(),
        descricao:form.descricao.trim(),unidade_medida:medida}
      const resultado = id ? await atualizarEquipamento(id,dados) : await criarEquipamento(dados)
      if(resultado.error) setErro(resultado.error.message || String(resultado.error))
      else if(id) setSucesso('Equipamento atualizado com sucesso. A quantidade em estoque foi preservada.')
      else if(resultado.data?.id) navigate('/cadastro?editar='+encodeURIComponent(resultado.data.id), { replace: true })
      else {setSucesso('Equipamento cadastrado com sucesso. ID gerado automaticamente.');setForm({...NOVO})}
    }catch(err){setErro(err.message||'Falha ao salvar o equipamento.')}
    finally{setSalvando(false)}
  }

  const field=(key,label,type='text',disabled=false)=><label style={{display:'grid',gap:6,fontWeight:600,fontSize:13}} key={key}>
    {label}<input className="form-control" type={type} disabled={disabled}
      required={key==='codigo'||key==='nome'}
      min={type==='number'?0:undefined} step={type==='number'?1:undefined}
      value={form[key]}
      onChange={e=>alterar(key,type==='number'?Number(e.target.value):e.target.value)}/>
  </label>

  if(id && loading) return <p style={{padding:20}}>Carregando equipamento...</p>
  if(id && !atual) return <div style={{padding:20}}>
    <p role="alert">Equipamento não encontrado nesta planta ou sem permissão de acesso.</p>
    <Link to="/equipamentos">Voltar aos equipamentos</Link>
  </div>

  return <div style={{padding:16,maxWidth:650,margin:'0 auto'}}>
    <h2 style={{fontSize:20,marginBottom:8}}>{id?'Editar equipamento':'Cadastro de equipamento'}</h2>
    <p style={{color:'#64748b',fontSize:13,marginBottom:20}}>
      {id?'Atualize os dados ou marque o item como Ativo/Inativo. O estoque permanece inalterado.':
        'O ID é gerado pelo banco. A referência é única dentro de cada planta.'}
    </p>
    <form onSubmit={salvar} className="card" style={{padding:20,display:'grid',gap:14}}>
      {field('codigo','Referência *')}
      {field('nome','Descrição *')}
      {field('descricao','Detalhes adicionais')}
      <label style={{display:'grid',gap:6,fontWeight:600,fontSize:13}}>Grupo
        <select className="form-control" value={form.categoria} onChange={e=>alterar('categoria',e.target.value)}>
          {CATEGORIAS.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label style={{display:'grid',gap:6,fontWeight:600,fontSize:13}}>U.M. (unidade de medida)
        <input className="form-control" list="unidades-medida" maxLength={12} required
          placeholder="Ex.: UN, M, KG" value={form.unidade_medida}
          onChange={e=>alterar('unidade_medida',e.target.value.toUpperCase())}/>
        <datalist id="unidades-medida">{UNIDADES.map(u=><option key={u.valor} value={u.valor}>{u.label}</option>)}</datalist>
        <span style={{fontSize:11,color:'#64748b',fontWeight:400}}>Sugestões: UN (unidade), M (metro), M², KG, L, CX, PCT e PAR.</span>
      </label>
      {id ? <label style={{display:'grid',gap:6,fontWeight:600,fontSize:13}}>
        Estoque atual
        <input className="form-control" type="number" readOnly value={form.estoque_atual}/>
        <small style={{color:'#64748b',fontWeight:400}}>Para somar ou retirar quantidades, utilize Movimentar ou Importar Planilha.</small>
      </label> : field('estoque_atual','Estoque inicial','number')}
      {field('estoque_minimo','Estoque mínimo','number')}
      <label style={{display:'grid',gap:8,fontWeight:600,fontSize:13}}>
        Foto do equipamento (opcional)
        <input className="form-control" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>carregarFoto(e.target.files?.[0])}/>
        <span style={{fontSize:11,color:'#64748b',fontWeight:400}}>Uma foto por cadastro. JPG, PNG ou WEBP, até 5 MB originais. A imagem é reduzida para o navegador de testes.</span>
        {form.foto_data_url ? <img src={form.foto_data_url} alt="Prévia do equipamento" style={{width:'100%',maxHeight:220,objectFit:'contain',borderRadius:12,background:'#f8fafc',padding:8}}/> : <span style={{display:'flex',alignItems:'center',gap:8,color:'#94a3b8'}}><Camera size={18}/> Nenhuma foto selecionada</span>}
        {form.foto_data_url&&<button type="button" className="btn btn-ghost" onClick={()=>alterar('foto_data_url','')}>Remover foto</button>}
      </label>
      <label style={{display:'flex',gap:10,alignItems:'center',fontSize:13}}>
        <input type="checkbox" checked={form.ativo} onChange={e=>alterar('ativo',e.target.checked)}/>
        Equipamento ativo
      </label>
      <span style={{fontSize:12,color:form.ativo?'#166534':'#92400e'}}>
        Status: {form.ativo?'Ativo':'Inativo'}
      </span>
      {erro&&<p role="alert" style={{color:'#b91c1c',margin:0}}>{erro}</p>}
      {sucesso&&<p role="status" style={{color:'#166534',margin:0}}>{sucesso}</p>}
      {id&&atual?.qr_code_id&&<EquipamentoQRCode equipamento={atual} plantaNome={PLANTAS.find(p=>p.codigo===planta)?.nome||planta}/>}
      <button className="btn btn-primary" type="submit" disabled={salvando}>
        {salvando?'Salvando...':id?'Salvar alterações':'Cadastrar equipamento'}
      </button>
      {id&&<Link to="/equipamentos" style={{textAlign:'center'}}>Voltar aos equipamentos</Link>}
    </form>
  </div>
}
