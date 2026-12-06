import {useId} from 'react';
import {kg,num} from '../../shared/utils/format';
import './VehicleCapacity.css';

interface VehicleCapacityProps{
 occupancyPercent:unknown;
 reservedKg:unknown;
 capacityKg:unknown;
 freeKg?:unknown;
 compact?:boolean;
}

export function VehicleCapacity({occupancyPercent,reservedKg,capacityKg,freeKg,compact=false}:VehicleCapacityProps){
 const clipId=`vehicle-fill-${useId().replace(/:/g,'')}`;
 const gradientId=`${clipId}-gradient`;
 const percent=Math.min(100,Math.max(0,num(occupancyPercent)));
 const complete=percent>=100;
 return <div className={`vehicle-capacity${compact?' vehicle-capacity--compact':''}`}>
  <div className="vehicle-capacity__heading"><span>Capacidad reservada</span><strong>{percent.toFixed(0)}%</strong></div>
  <div className="vehicle-capacity__truck" role="progressbar" aria-label="Ocupación del vehículo" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
   <svg viewBox="0 0 210 88" aria-hidden="true">
    <defs>
     <clipPath id={clipId}><rect x="22" y="8" width="118" height="58" rx="8"/></clipPath>
     <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stopColor="#46b879"/><stop offset="100%" stopColor="#228757"/></linearGradient>
    </defs>
    <path d="M6 23h7M2 35h10M9 47h5" className="vehicle-capacity__motion"/>
    <rect x="22" y="8" width="118" height="58" rx="8" className="vehicle-capacity__trailer"/>
    <rect x="22" y="8" width={118*percent/100} height="58" className="vehicle-capacity__fill" clipPath={`url(#${clipId})`} fill={`url(#${gradientId})`}/>
    <path d="M32 17h98M51 24v38M76 24v38M112 24v38" className="vehicle-capacity__seams"/>
    <rect x="22" y="8" width="118" height="58" rx="8" className="vehicle-capacity__trailer-outline"/>
    <path d="M143 28h19c5 0 8 2 12 6l18 19c4 4 5 7 5 12v3h-54z" className="vehicle-capacity__cab"/>
    <path d="M151 36h13l15 16h-28z" className="vehicle-capacity__window"/>
    <path d="M143 64h54v5a3 3 0 0 1-3 3h-48a3 3 0 0 1-3-3z" className="vehicle-capacity__chassis"/>
    <rect x="189" y="57" width="7" height="4" rx="1.5" className="vehicle-capacity__light"/>
    <circle cx="54" cy="71" r="12" className="vehicle-capacity__wheel"/>
    <circle cx="54" cy="71" r="7" className="vehicle-capacity__hub"/>
    <circle cx="54" cy="71" r="2.5" className="vehicle-capacity__hub-center"/>
    <circle cx="174" cy="71" r="12" className="vehicle-capacity__wheel"/>
    <circle cx="174" cy="71" r="7" className="vehicle-capacity__hub"/>
    <circle cx="174" cy="71" r="2.5" className="vehicle-capacity__hub-center"/>
   </svg>
  </div>
  <div className="vehicle-capacity__weights"><span>{kg(reservedKg)} / {kg(capacityKg)}</span>{freeKg!==undefined&&<span>{kg(freeKg)} libres</span>}</div>
  {complete&&<strong className="vehicle-capacity__ready" role="status">Listo para programar</strong>}
 </div>
}
