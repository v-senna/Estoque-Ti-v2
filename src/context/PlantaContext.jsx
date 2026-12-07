import { createContext,useContext,useState,useEffect } from 'react'
import { PLANTAS } from '../lib/plantas'
import { useUsuario } from './UsuarioContext'
const Context=createContext(null)
export function PlantaProvider({children}) {
  const {usuario}=useUsuario()
  const permitidas=usuario?.plantas || []
  const [planta,setPlanta]=useState('')
  useEffect(()=>{
    if(!usuario) {setPlanta('');return}
    if(!permitidas.includes(planta)) setPlanta(permitidas[0]||'')
  },[usuario,planta])
  function selecionar(value) {
    if(!permitidas.includes(value)) return
    setPlanta(value)
  }
  return <Context.Provider value={{planta,selecionar,permitidas}}>{children}</Context.Provider>
}
export const usePlanta=()=>useContext(Context)
export function SeletorPlanta() {
  const {planta,selecionar,permitidas}=usePlanta()
  return <label className="plant-selector">
    <span>Planta</span>
    <select aria-label="Planta" value={planta} onChange={e=>selecionar(e.target.value)}>
      {PLANTAS.filter(p=>permitidas.includes(p.codigo)).map(p=><option key={p.codigo} value={p.codigo}>{p.codigo} - {p.nome}</option>)}
    </select>
  </label>
}
