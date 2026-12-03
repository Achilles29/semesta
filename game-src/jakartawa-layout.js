// Public city plan. Filmed episodes retain their own parcels and camera marks.
import {CIVIC_FACILITIES as original} from './civic-development-layout.js';

import parcels from './jakartawa-parcels.json' with {type:'json'};
const extra=[
  ['istana','Istana Presiden','government','Aula Presiden'],
  ['dpr','Gedung DPR','assembly','Ruang sidang rakyat'],
  ['kantor','Kompleks Perkantoran Merdeka','office','Lobi perkantoran'],
  ['apotek','Apotek Sehat','health','Loket apotek'],
  ['sembako','Toko Sembako Bu Ida','economy','Toko kebutuhan warga'],
  ['taman','Taman Kerukunan','park','Paviliun taman'],
].map(([id,name,category,service])=>({id,name,category,service}));
export const CIVIC_FACILITIES=Object.freeze([...original,...extra].map(f=>{
  const [x,z,width,depth,front]=parcels[f.id];
  return Object.freeze({...f,x,z,width,depth,front});
}));

const road=(x,z,xx,zz,width=7)=>({from:[x,z],to:[xx,zz],width});
export const DEVELOPMENT_ROADS=Object.freeze([
  // Government boulevard links the existing two central gravel streets.
  road(-95,-110,235,-110,10),road(-20,-110,-20,-105),road(17,-110,17,-103),
  road(235,-110,235,102),road(-20,87,-20,102),road(17,83,17,102),
  road(-135,102,292,102),road(-135,102,-135,342),road(110,102,110,226),
  road(-135,175,125,175),road(-46,226,244,226),
  road(244,102,244,264),road(244,204,292,204),
  // School and stadium share the west approach. Market frontage serves the estate.
  road(-135,249,8,249),road(8,226,8,264),road(8,264,244,264),
  road(-135,342,8,342),road(8,264,8,356),road(-7,356,8,356,2.5),
]);
export const civicDoor=f=>({x:f.x,z:f.z+f.front*((f.category==='park'?4:f.id==='stadion'?f.depth*.45:f.depth*.325)+1.4)});

export const HOUSING_PARK=Object.freeze({id:'taman-griya',name:'Taman Bermain Griya',x:-17,z:356,width:19,depth:15,entry:{x:-7,z:356,yaw:Math.PI/2}});

export function housingPark(placements){
  const p={...HOUSING_PARK,front:1,...placements?.[HOUSING_PARK.id]};
  return {...p,entry:{x:p.x+10*p.front,z:p.z,yaw:p.front*Math.PI/2}};
}
