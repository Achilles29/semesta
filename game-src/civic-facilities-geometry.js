import {gravelFootprints,roadFootprint,streetPatches,streetSurface} from './street-junctions.js';
import {createCityLighting} from './city-lighting.js';
import {finishCitySurfaces} from './city-street-materials.js';
import * as THREE from 'three';
import {republicGeometry} from './republic-geometry.js';
import {CIVIC_FACILITIES,DEVELOPMENT_ROADS,developmentGroundHeight} from './civic-development-layout.js';
export function createCivicFacilities({parent,geometries,materials,textures,heightAt=developmentGroundHeight,facilities=CIVIC_FACILITIES,roads=DEVELOPMENT_ROADS,park,urban=false}){
  const terrainHeight=heightAt;
  let greens=null;
  const occluders=[],g=republicGeometry({geometries,materials,textures,occluders}),root=g.group(parent,'CivicDevelopment'),buildings=new Map();
  const samples=urban?[-1,0,1]:[-1,1];
  const baseFor=f=>Math.max(...samples.flatMap(a=>samples.map(b=>terrainHeight(f.x+a*f.width/2,f.z+b*f.depth/2))))+.1;
  const footprints=urban?roads.map(roadFootprint):[];
  const paving=[];
  function lay(name,color,polygon,exclusions,lift){
    const patches=streetPatches(polygon,exclusions);
    if(patches.length)g.mesh(root,name,streetSurface(patches,terrainHeight,lift),g.material(color),[0,0,0],[1,1,1],false);
  }
  for(const [index,road] of roads.entries()){
    const dx=road.to[0]-road.from[0],dz=road.to[1]-road.from[1],length=Math.hypot(dx,dz),steps=urban?1:Math.ceil(length/3);
    if(urban){
      const z=(road.from[1]+road.to[1])/2;
      for(const sign of [-1,1]){
        const off=sign*(road.width/2+.85);
        const shift=p=>[p[0]+(dz?off:0),p[1]+(dx?off:0)];
        const curb=roadFootprint({from:shift(road.from),to:shift(road.to),width:1.7});
        lay('Trotoar','#cbbda8',curb,[...gravelFootprints,...footprints,...paving],.14);paving.push(curb);
      }
      if(dx&&length>100){
        for(let along=19;along<length-8;along+=42){
          const px=road.from[0]+along,pz=z-road.width/2-1.1;
          if(roads.some(r=>r.from[0]===r.to[0]&&Math.abs(px-r.from[0])<7))continue;
          g.cylinder(root,'StreetTreeTrunk','#7f6650',[px+4,1.35,pz-1.5],.19,2.7);
          g.ball(root,'StreetCanopy','#53815b',[px+4,3.5,pz-1.5],[1.7,1.6,1.8]);
        }
      }
      const others=footprints.filter((_,i)=>i!==index);
      for(let i=5;i<length-3;i+=14){
        const mark=d=>[road.from[0]+dx*d/length,road.from[1]+dz*d/length];
        lay('Marka','#e5cd86',roadFootprint({from:mark(i-1.5),to:mark(i+1.5),width:.16}),[...gravelFootprints,...others],.084);
      }
      lay('DistrictRoad','#565c60',footprints[index],[...gravelFootprints,...footprints.slice(0,index)],.065);
      continue;
    }
    for(let i=0;i<steps;i++){const x=road.from[0]+dx*(i+.5)/steps,z=road.from[1]+dz*(i+.5)/steps;g.box(root,'DistrictRoad','#b9b2a0',[x,terrainHeight(x,z)+.03,z],[dx?length/steps:road.width,.06,dz?length/steps:road.width]);}
  }
  if(park){
    const yard=g.group(root,park.id,[park.x,terrainHeight(park.x,park.z),park.z]);
    yard.rotation.y=park.front===-1?Math.PI:0;
    g.box(yard,'RumputTamanGriya','#799b60',[0,.015,0],[park.width,.03,park.depth]);
    g.box(yard,'Trotoar','#d1bd9e',[0,.04,1],[park.width,.08,1.8]);
    for(const x of [-6,6]){
      g.cylinder(yard,'BatangPeneduh','#795e49',[x,1.5,-4],.2,3);
      g.ball(yard,'TajukPeneduh','#5d8956',[x,3.4,-4],[2.25,1.7,2.25]);
      g.box(yard,'BangkuOrangTua','#936c48',[x,.45,-1.1],[2.5,.45,.75]);
    }
    for(const x of [-2,2])for(const z of [-5,-2])g.beam(yard,'KakiAyunan','#527b75',[x,0,z],[x,2.65,-3.5],.085);
    g.beam(yard,'PalangAyunan','#c68b51',[-2.2,2.65,-3.5],[2.2,2.65,-3.5],.1);
    for(const x of [-1,1]){
      for(const side of [-.33,.33])g.beam(yard,'TaliAyunan','#76664c',[x+side,2.65,-3.5],[x+side,.63,-3.5],.025);
      g.box(yard,'KursiAyunan','#c28b53',[x,.59,-3.5],[.78,.12,.47]);
    }
    g.sign(yard,'PapanTamanGriya',[park.name.toUpperCase()],[4.8,1.25,3],[4.5,.65]);
  }
  for(const f of facilities){
    const base=baseFor(f),building=g.group(root,f.id,[f.x,base,f.z]),steps=[];
    const front=f.front===-1?-1:1;
    building.rotation.y=front===-1?Math.PI:0;
    const layer=(name,at)=>{const obj=g.group(building,name);steps.push({obj,at});return obj;};
    const pad=layer('Foundation',.04),frame=layer('Frame',.22),walls=layer('Walls',.44),roof=layer('Roof',.68),finish=layer('Finish',.86);
    const w=f.width*.78,d=f.depth*.65,floors=urban&&f.id==='hunian'?2:f.id==='kantor'?5:f.id==='rumah-sakit'?4:['istana','dpr'].includes(f.id)?2:['sekolah','polisi','kodim'].includes(f.id)?3:f.id==='damkar'?2:1,h=floors>1?floors*4.2:f.category==='worship'?6:5.5;
    const low=Math.min(...[-.5,0,.5].flatMap(a=>[-.5,0,.5].map(b=>terrainHeight(f.x+a*f.width,f.z+b*f.depth))));
    const slab=urban?base-low+.25:1;
    g.box(pad,'RaisedSite',f.category==='park'?'#709557':'#b8b3a1',[0,-slab/2,0],[f.width,slab,f.depth]);
    if(urban){
      const edge=f.z+front*f.depth/2;
      const crossings=roads.filter(r=>r.from[1]===r.to[1]&&f.x>=Math.min(r.from[0],r.to[0])&&f.x<=Math.max(r.from[0],r.to[0]));
      const lengths=crossings.map(r=>front*(r.from[1]-edge)-r.width/2).filter(distance=>distance>0&&distance<=40);
      if(lengths.length){
        const length=Math.min(...lengths);
        g.box(pad,'JalurKeJalan','#cebea3',[0,-.035,f.depth/2+length/2],[2.6,.1,length]);
      }
    }
    if(urban && f.id!=='stadion'){
      g.box(pad,'PintuKeTrotoar','#cfc0a5',[0,.025,f.depth*.42],[2.6,.05,f.depth*.18]);
    }
    if(f.category!=='park')for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])g.box(frame,'StructuralColumn','#a6a9a2',[x,h/2,z],[.5,h,.5]);
    if(f.category==='park'){
      if(urban)for(const sx of [-1,1])for(const sz of [-1,1]){
        const x=sx*(f.width/2-5),z=sz*(f.depth/2-5);
        g.cylinder(walls,'BatangPeneduh','#795e49',[x,1.6,z],.21,3.2);
        g.ball(finish,'TajukPeneduh','#5d8956',[x,4,z],[2.7,2.1,2.7]);
      }
      g.box(pad,'JalurTaman','#c9ab86',[0,.06,0],[3,.12,f.depth]);
      for(const x of [-3.4,3.4])for(const z of [-3,3])g.cylinder(walls,'TiangPaviliun','#815939',[x,1.8,z],.18,3.6);
      g.box(roof,'AtapPaviliun','#657958',[0,3.7,0],[8,.4,7.5]);
      for(const x of [-8,8])g.box(finish,'BangkuTaman','#936d47',[x,.5,1],[3,.45,.8]);
    }else if(f.id==='stadion'){
      g.box(walls,'Pitch','#588b5b',[0,.08,0],[66,.16,42]);
      for(const x of [-33,33])g.box(finish,'TouchLine','#f2f2db',[x,.18,0],[.16,.03,42]);
      for(const z of [-21,21])g.box(finish,'GoalLine','#f2f2db',[0,.18,z],[66,.03,.16]);
      g.box(finish,'HalfwayLine','#f2f2db',[0,.18,0],[.16,.03,42]);
      const circle=g.mesh(finish,'CenterCircle',new THREE.RingGeometry(6.8,7,40),g.material('#f2f2db',{side:THREE.DoubleSide}),[0,.2,0]);circle.rotation.x=-Math.PI/2;
      for(const side of [-1,1])for(let i=0;i<5;i++)g.box(walls,'TerracedStand',i%2?'#b4c7c7':'#6d8da1',[0,.6+i*.65,side*(24+i*1.3)],[80,.6,1.25]);
      for(const side of [-1,1]){g.box(roof,'StandCanopy','#567381',[0,5.5,side*29],[84,.25,12]);for(const z of [-3.5,3.5])g.beam(finish,'GoalPost','#f5f1dd',[side*32,0,z],[side*32,2.5,z],.08);g.beam(finish,'GoalBar','#f5f1dd',[side*32,2.5,-3.5],[side*32,2.5,3.5],.08);}
    }else{
      const color=f.id==='damkar'?'#c95748':f.id==='kodim'?'#6b8060':f.id==='polisi'?'#dad2bc':f.category==='health'?'#e4eeeb':f.category==='worship'?'#eee1c9':'#d5dbc8';
      g.box(walls,'MainVolume',color,[0,h/2,0],[w,h,d]);
      g.box(roof,'Cornice','#f1e8d2',[0,h+.2,0],[w+1,.4,d+1]);
      const roofColor=['kelenteng','vihara','pura'].includes(f.id)?'#9c4739':'#617d7f';
      if(['gereja-kristen','gereja-katolik','sekolah','agro','bengkel','gudang'].includes(f.id)){
        const run=w/2+.5,rise=f.category==='worship'?5:2.3;
        for(const side of [-1,1]){const r=g.box(roof,'PitchedRoof',roofColor,[side*run/2,h+rise/2+.5,0],[Math.hypot(run,rise),.3,d+2]);r.rotation.z=-side*Math.atan2(rise,run);g.triangle(roof,'Gable',color,[[-run,h+.4,side*d/2],[run,h+.4,side*d/2],[0,h+rise+.4,side*d/2]]);}
      }else g.box(roof,'FlatRoof',roofColor,[0,h+.55,0],[w+1.5,.3,d+1.5]);
      for(let floor=0;floor<floors;floor++)for(let x=-w/2+3;x<w/2;x+=5){if(Math.abs(x)<3)continue;g.box(finish,'Window','#769caa',[x,(floors>1?floor*4.2+2.3:h*.58),d/2+.07],[2.6,2,.12]);g.box(finish,'WindowSill','#f0ead6',[x,(floors>1?floor*4.2+2.3:h*.58)-1,d/2+.18],[2.9,.15,.35]);}
      g.box(finish,'Entrance','#3c646b',[0,1.6,d/2+.08],[3,3.2,.16]);
      g.box(finish,'EntranceCanopy','#d7c79d',[0,3.5,d/2+1.3],[5,.2,3]);
      if(floors>1){
        const accent=f.id==='polisi'?'#bda45e':f.id==='kodim'?'#a7b67c':'#e5dcc4';
        for(let floor=1;floor<floors;floor++)g.box(finish,'StoreyBand',accent,[0,floor*4.2,0],[w+.4,.25,d+.4]);
        for(const x of [-w*.32,-w*.16,w*.16,w*.32])g.box(finish,'GrandPorticoColumn',accent,[x,3,d/2+2],[.65,6,.65]);
        g.box(finish,'GrandPorticoRoof',accent,[0,6.2,d/2+1.7],[w*.75,.6,4]);
        for(let step=0;step<3;step++)g.box(pad,'CeremonialSteps','#c9c1ac',[0,.1+step*.14,d/2+3-step*.5],[w*.8, .2,1.2]);
        g.box(finish,'CentralGlassSpine','#335f78',[0,h*.65,d/2+.15],[4.5,h*.5,.18]);
        if(['polisi','kodim'].includes(f.id)){g.cylinder(finish,'CivicEmblem',accent,[0,h-1.3,d/2+.35],1.1,.2).rotation.x=Math.PI/2;g.sign(finish,'EmblemLetters',[f.id==='polisi'?'RW':'TNW'],[0,h-1.3,d/2+.5],[1.7,.9],{background:f.id==='polisi'?'#263e64':'#3f563b',color:'#f7d887'});}
        for(const x of [-w/2-1,w/2+1]){g.cylinder(finish,'FlagMast','#bfc8c5',[x,5,d/2+2],.06,10);g.box(finish,'RepublicFlagRed','#c53640',[x+.75,9.3,d/2+2],[1.5,.55,.05]);g.box(finish,'RepublicFlagWhite','#fff4db',[x+.75,8.75,d/2+2],[1.5,.55,.05]);}
      }
      if(f.id==='istana'){
        for(let i=-3;i<=3;i++)g.cylinder(finish,'KolomSerambi','#fff4da',[i*3.2,3,d/2+2.7],.35,6);
        g.triangle(roof,'PedimenIstana','#efe1bf',[[-12,6.5,d/2+3],[12,6.5,d/2+3],[0,10,d/2+3]]);
        for(const side of [-1,1])g.box(walls,'SayapIstana','#e7dec9',[side*w*.48,2.3,1],[6,4.6,d*.9]);
      }
      if(f.id==='dpr')for(const side of [-1,1]){
        const shell=g.ball(roof,'KubahSidang','#577f69',[side*w*.19,h+1,0],[w*.24,4,d*.47]);shell.rotation.z=-side*.18;
      }
      if(f.id==='kantor')g.box(roof,'MenaraKantor','#667e87',[w*.27,h+4,-1],[w*.32,8,d*.82]);
      if(urban && f.category==='economy'){
        for(let i=0;i<8;i++)g.box(finish,'TendaKios',i%2?'#f8deb0':'#a9523f',[(i-3.5)*w/8,3.15,d/2+1.65],[w/8,.16,2.3]).rotation.x=.12;
      }
      if(f.id==='masjid'){
        g.ball(roof,'Dome','#5b9b88',[0,h+1.7,0],[5.5,4.8,5.5]);
        g.cylinder(roof,'Minaret','#e5dbc1',[-w/2+1,h,0],1,2*h);g.ball(roof,'MinaretCap','#5b9b88',[-w/2+1,2*h+.6,0],[1.4,1.2,1.4]);
      }
      if(f.id.startsWith('gereja')){g.box(roof,'CrossVertical','#d4bc83',[0,h+6,d/2],[.35,2.7,.35]);g.box(roof,'CrossHorizontal','#d4bc83',[0,h+6.4,d/2],[1.7,.35,.35]);if(f.id==='gereja-katolik'){g.cylinder(roof,'BellTower','#e0d1b3',[-w/2+2,h+1,0],2,7);}}
      if(['pura','vihara','kelenteng'].includes(f.id))for(let i=0;i<(f.id==='pura'?5:3);i++){
        const size=(f.id==='pura'?10:14)-i*1.7,color=f.id==='pura'?'#414a42':f.id==='vihara'?'#a58a4d':'#a33e34';
        const tier=g.mesh(roof,'TieredRoof',g.geometry('tier',()=>new THREE.ConeGeometry(1,1,4)),g.material(color),[0,h+1.5+i*1.6,0],[size*.71,2.1,size*.55]);tier.rotation.y=Math.PI/4;
        g.box(roof,'TierEave',color,[0,h+.5+i*1.6,0],[size,.18,size*.78]);
      }
      if(f.id==='pura')for(const side of [-1,1])for(let i=0;i<4;i++)g.box(finish,'SplitGate','#6d6d62',[side*3,.65+i*1.1,d/2+3],[2.6-i*.4,1.1,1.6]);
      if(f.id==='kelenteng')for(const side of [-1,1])g.cylinder(finish,'RedPillar','#ad4336',[side*(w/2-1),h/2,d/2+.3],.3,h);
      if(f.id==='rumah-sakit'){g.box(finish,'HealthVertical','#418b91',[0,h-1,d/2+.2],[.6,2.5,.15]);g.box(finish,'HealthHorizontal','#418b91',[0,h-1,d/2+.22],[2.5,.6,.15]);}
      if(f.id==='damkar'){for(const x of [-8,8]){g.box(finish,'ApplianceBay','#415256',[x,2,d/2+.15],[6,4,.2]);g.box(finish,'FireEngine','#c84131',[x,1,d/2+2],[2.8,1.7,4]);}}
      if(f.category==='economy')for(const x of [-w/2+3,w/2-3])g.box(finish,'StockCrate','#bd9465',[x,.6,d/2+2],[1.6,1.2,1.6]);
    }
    if(urban&&f.id==='agro'){
      const z=f.depth/2-1;
      g.box(finish,'PetakLatihan','#795436',[-4,.19,z],[4,.38,2]);
      g.sign(finish,'PapanKebun',['KEBUN SAWI'],[-4,1.35,z-1],[2.1,.55]);
      greens=g.group(finish,'SawiWarga');greens.position.set(-4,.39,z);
      for(const x of [-1.25,0,1.25])for(const dz of [-.44,.44]){
        const leaf=g.ball(greens,'DaunSawi','#729346',[x,.24,dz],[.36,.48,.31]);
        leaf.rotation.z=x<0?-.28:.28;
      }
      greens.visible=false;
    }
    if(urban&&f.id==='pasar')g.sign(finish,'LapakWarga',['LAPAK WARGA','HASIL PANEN & KERAJINAN'],[-4,2,f.depth/2-.6],[5.2,1.5]);
    if(urban&&f.id==='bengkel')g.sign(finish,'DealerSepeda',['KENDARAAN','SEPEDA LISTRIK'],[-4,2,f.depth/2-.6],[4.8,1.5]);
    if(urban&&f.id==='hunian')g.sign(finish,'BursaHunian',['BURSA HUNIAN','JR 101–104 / 201–204'],[-4,2,f.depth/2-.6],[4.8,1.5]);
    if(urban&&['pasar','agro','sembako','bengkel','sekolah','gudang','stadion'].includes(f.id)){
      const counterZ=f.depth/2+.5;
      g.box(finish,'LoketKurir','#846746',[3,.55,counterZ],[2.1,1.1,.9]);
      g.box(finish,'TiangPapanPesanan','#53624c',[3,1.55,counterZ-.25],[.15,1.4,.15]);
      g.sign(finish,'PapanPesanan',[f.id==='pasar'?'PESANAN PASAR':'LOKET KURIR'],[3,2.2,counterZ],[3,.75]);
    }
    g.sign(finish,'FacilityName',f.id==='kodim'?['MARKAS KOMANDO','TENTARA NASIONAL WKWKWK']:f.id==='polisi'?['KEPOLISIAN','REPUBLIK WKWKWK']:[f.name.toUpperCase()],[0,4.7,f.depth/2-.7],[Math.min(22,f.width*.8),1.7],{background:'#244b56',color:'#fff0ce'});
    buildings.set(f.id,{...f,root:building,steps,base});
  }
  const occlusionGroups=[];
  if(urban)for(const b of buildings.values()){
    const meshes=[];b.root.traverse(o=>{if(o.isMesh)meshes.push(o);});
    occlusionGroups.push({b,meshes});
  }
  function nearOccluders(x,z){
    const nearby=[];
    for(const {b,meshes} of occlusionGroups)if(b.steps[0].obj.visible&&Math.abs(x-b.x)<b.width/2+48&&Math.abs(z-b.z)<b.depth/2+48)nearby.push(...meshes);
    return nearby;
  }
  const lighting=urban?createCityLighting({root,roads,park,cityPark:facilities.find(f=>f.id==='taman'),heightAt,geometries,materials}):null;
  if(urban)finishCitySurfaces(root,{textures,materials,geometries});
  const apply=values=>{for(const [id,b] of buildings)for(const step of b.steps){const t=Math.max(0,Math.min(1,((values[id]||0)-step.at)/.13));step.obj.visible=t>0;step.obj.scale.y=Math.max(.001,t*t*(3-2*t));}};apply({});
  return {root,buildings,occluders,nearOccluders,apply,setCrop(size){if(greens){greens.visible=size>0;greens.scale.y=size;}},setDaylight:lighting?.update,setHousingLights:lighting?.setHousing,dispose(){lighting?.dispose();root.removeFromParent();}};
}
