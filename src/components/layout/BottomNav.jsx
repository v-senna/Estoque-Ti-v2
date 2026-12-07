import { useUsuario } from '../../context/UsuarioContext'
import { ShieldCheck } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard,Package,ArrowRightLeft,FileBarChart,PlusSquare,UserRound } from 'lucide-react'
const navItems=[
  {to:'/',icon:LayoutDashboard,label:'Dashboard'},
  {to:'/equipamentos',icon:Package,label:'Equipamentos'},
  {to:'/cadastro',icon:PlusSquare,label:'Cadastro'},
  {to:'/movimentacao',icon:ArrowRightLeft,label:'Movimentar'},
  {to:'/relatorios',icon:FileBarChart,label:'Relatórios'},
  {to:'/minha-conta',icon:UserRound,label:'Minha Conta'},
]
export function BottomNav() {
 const {usuario}=useUsuario()
 const items=usuario?.master ? [
   {to:'/',icon:ShieldCheck,label:'Administração'},
   {to:'/minha-conta',icon:UserRound,label:'Minha Conta'},
 ] : navItems
 return <nav className="bottom-nav" role="navigation" aria-label="Navegação principal">
  {items.map(({to,icon:Icon,label})=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`nav-item${isActive?' active':''}`} aria-label={label}>
    <span className="nav-icon"><Icon size={20} strokeWidth={2}/></span>
    <span className="nav-label">{label}</span>
  </NavLink>)}
 </nav>
}
