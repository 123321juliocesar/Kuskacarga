import {ArrowUpRight,ArrowRight,Bell,Package,Truck,Store,Sprout,Sparkles,Wallet,CalendarDays,TrendingUp} from 'lucide-react';
import {useAuth} from '../auth/AuthContext';
import {useResource} from '../../shared/hooks/useResource';
import {useRows} from '../../shared/hooks/useRows';
import {dashboardService as s} from './dashboard.service';
import {PageHead,Resource,Empty} from '../../shared/components/UI';
import {TripCard} from '../viajes/ViajesPage';
import {mercadoService} from '../mercado/mercado.service';
import {date,kg,num,pen} from '../../shared/utils/format';
import {roleNames,type Row} from '../../shared/types';

const greeting={
 PRODUCTOR:['Tu cosecha, nuevas oportunidades.','Publica tus productos y deja que KuskaCarga encuentre compradores y transporte.','Publicar producto','ofertas'],
 COMPRADOR:['Abastece tu negocio, sin complicaciones.','Encuentra productores locales y organiza tus entregas.','Publicar necesidad','demandas'],
 TRANSPORTISTA:['Cada viaje, mejor aprovechado.','Gestiona tu flota, disponibilidad y recojos desde un solo lugar.','Mis vehículos','vehiculos'],
 ADMIN:['Conectemos el campo con el mercado.','Supervisa la comercialización, consolida cargas y programa los recojos.','Gestionar viajes','viajes']
};

export function DashboardPage(){
 const {me,role}=useAuth();
 const summary=useResource<Row>(()=>s.summary(),role);
 const trips=useRows('viajes',s.trips);
 const notices=useRows('notificaciones',s.notices);
 const market=useRows('mercado',()=>mercadoService.stats('mercado'));
 const x:Row=summary.data??{};
 const g=greeting[role];
 const metrics=role==='TRANSPORTISTA'
  ?[['Viajes visibles',trips.data?.length??0,Truck],['Viajes programados',trips.data?.filter(t=>t.estado==='programado').length??0,CalendarDays],['Avisos no leídos',num(x.avisos_no_leidos),Bell]]
  :[[role==='COMPRADOR'?'Demandas activas':'Ofertas activas',num(role==='COMPRADOR'?x.demandas:x.ofertas),role==='COMPRADOR'?Store:Sprout],['Pedidos reservados',num(x.pedidos_reservados),Package],['Operaciones entregadas',pen(x.valor_operaciones_entregadas_pen),Wallet],['Avisos no leídos',num(x.avisos_no_leidos),Bell]];
 const max=Math.max(1,...(market.data??[]).map(r=>num(r.demanda_pendiente_kg)));

 return <>
  <PageHead eyebrow="RESUMEN GENERAL" title={`Hola, ${me?.perfil?.nombres??''} 👋`} description={`Este es tu panel de ${roleNames[role].toLowerCase()}. Mantente al día con KuskaCarga.`} action={<span className="today"><CalendarDays size={16}/>{new Intl.DateTimeFormat('es-PE',{dateStyle:'long',timeZone:'America/Lima'}).format(new Date())}</span>}/>
  <section className="welcome"><div><span className="welcome-tag"><Sparkles size={15}/> CONECTAMOS EL CAMPO</span><h2>{g[0]}</h2><p>{g[1]}</p><a className="btn white-btn" href={'#'+g[3]}>{g[2]} <ArrowRight size={17}/></a></div><div className="welcome-art" aria-hidden="true"><div className="halo"/><div className="hero-truck"><Truck size={105} strokeWidth={1.3}/></div><div className="leaf-tag"><Sprout size={23}/></div><div className="package-tag"><Package size={23}/></div></div></section>
  <Resource {...summary}><div className="metric-grid">{metrics.map(([title,value,Icon])=>{const I=Icon as typeof Bell;return <article className="metric" key={String(title)}><div className="metric-top"><span>{String(title)}</span><div className="icon-tile"><I size={19}/></div></div><strong>{String(value)}</strong><small>Según registros del sistema</small></article>})}</div></Resource>
  <div className="dashboard-grid">
   <section><div className="section-heading"><div><h2>Viajes y carga compartida</h2><p>Capacidad reservada y próximos recojos</p></div><a href="#viajes">Ver todos <ArrowUpRight size={15}/></a></div><Resource {...trips}>{trips.data?.length?<div className="trip-grid">{trips.data.slice(0,2).map(r=><TripCard r={r} key={r.id}/>)}</div>:<div className="panel"><Empty text="Aún no tienes viajes asignados."/></div>}</Resource></section>
   <section><div className="section-heading"><div><h2>Actividad reciente</h2><p>Tu bandeja personal</p></div><a href="#notificaciones">Ver avisos <ArrowUpRight size={15}/></a></div><Resource {...notices}><div className="panel compact-notices">{notices.data?.length?notices.data.slice(0,3).map(r=><a href="#notificaciones" className="notice" key={r.id}><div className="icon-tile"><Bell size={17}/></div><div className="notice-body"><strong>{r.titulo}</strong><p>{r.mensaje}</p><small>{date(r.programada_en)}</small></div>{r.no_leida&&<span className="dot"/>}</a>):<Empty text="No hay avisos recientes."/>}</div></Resource></section>
  </div>
  <section className="panel padded"><div className="section-heading"><div><h2><TrendingUp size={19}/> Oportunidades del mercado</h2><p>Demanda pendiente de productos</p></div><a href="#mercado">Explorar mercado <ArrowUpRight size={15}/></a></div><Resource {...market}>{market.data?.length?market.data.slice().sort((a,b)=>num(b.demanda_pendiente_kg)-num(a.demanda_pendiente_kg)).slice(0,4).map(r=><div className="market-row" key={r.producto_id}><strong>{r.nombre}</strong><div className="progress"><i style={{width:`${num(r.demanda_pendiente_kg)/max*100}%`}}/></div><span>{kg(r.demanda_pendiente_kg)}</span></div>):<Empty/>}</Resource></section>
 </>
}
