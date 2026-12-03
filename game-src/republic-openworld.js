import {waypointBearing} from './republic-bearings.js';
import {mountCitizenEconomy} from './citizen-economy.js';
import {mountMarketOrders} from './market-orders.js';
import {PUBLIC_PARKS} from './republic-nature-layout.js';
import {houseEntry,placed} from './housing-streets.js';
import {createCitizenActivityPose} from './citizen-activity-pose.js';
import {cityService,serviceOpen} from './city-services.js';
import {currentRepublicLight} from './republic-clock.js';
import * as THREE from 'three';
import {createCapitalContext,createRepublicTerrainStream} from './republic-capital-scene.js';
import {WORLD_PHASE_EVENT,worldDestination,getWorldPhase,normalizeWorldPhase,CAPITAL_LAYOUT,publicTerrainHeight as terrainHeight,moveWorldPosition,worldFloorHeight} from './republic-world-layout.js';
import {preloadRepublicBuildingLogo} from './republic-building-identity.js';
import {createRepublicPresence} from './republic-presence.js';
import {mountConstruction} from './republic-construction.js';
import {createSubsidyNeighborhood} from './subsidy-neighborhood.js';
import {createCityWildlife} from './city-wildlife.js';
import {mountCitizenHome,createCitizenRoomView} from './citizen-home.js';
import {createStoryHomes} from './citizen-story-homes-geometry.js';
import {PUBLIC_SITEPLAN_BOUNDS,STORY_NEIGHBORHOOD,publicStoryHomes} from './citizen-story-homes.js';
import {HOME_LAYOUT} from './citizen-home-layout.js';
import {CIVIC_FACILITIES,DEVELOPMENT_ROADS,housingPark,civicDoor} from './jakartawa-layout.js';
import {createCivicFacilities} from './civic-facilities-geometry.js';
import {getSharedWorldSnapshot,WORLD_STATE_EVENT} from './republic-world-state.js';
import {createWelcomeParcel} from './citizen-home-parcel.js';
import {WORLD_HUD_CSS,applyWorldHudLayout,bindRunToggle} from './republic-world-hud.js';
import {presets,normalizeAvatarConfig} from './avatar-v15-config.js';
import {loadAvatarProfile,createHumanModel,disposeAvatar,animateAvatar,avatarSpeed} from './avatar-runtime.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const presetMap=new Map(presets.map(p=>[p.id,p]));
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
export const WORLD_RESIDENT_LIMIT=4;
export const WORLD_MOVEMENT_MULTIPLIER=Object.freeze({Walk:1.35,Run:1.5});
export const worldMovementSpeed=(actor,clip='Walk')=>avatarSpeed(actor,clip)*WORLD_MOVEMENT_MULTIPLIER[clip];
export const WORLD_ZOOM_BOUNDS=Object.freeze({min:2.2,max:1800});
export const clampWorldZoom=value=>clamp(Number.isFinite(value)?value:7.2,WORLD_ZOOM_BOUNDS.min,WORLD_ZOOM_BOUNDS.max);
export const worldLabelVisible=({distance,screenX,self=false,npc=false})=>!self&&distance<=(npc?36:12)&&Math.abs(screenX)<(npc ? .88 : .72);
export function worldAvatarConfig(citizen){
  let input=citizen?.avatar_config||citizen?.avatarConfig||citizen?.config;
  if(!input&&citizen?.presetId)input=presetMap.get(citizen.presetId)?.config;
  if(!input)input=presetMap.get('v15-warga-aulia-talita2')?.config||presetMap.get('v15-laras')?.config||presets[0].config;
  const config=normalizeAvatarConfig(input);if(!config.presetId&&presetMap.has(citizen?.presetId))config.presetId=citizen.presetId;return config;
}
/** Story actors belong to episode production. Only deliberate NPCs live here. */
export function worldResidents(city='jakarta',placements={}){
  const frontage=id=>{
    const facility=placed(CIVIC_FACILITIES.find(f=>f.id===id),placements);
    return [facility.x-2,facility.z+facility.front*(facility.depth/2+1.5)];
  };
  const garden=housingPark(placements);
  return [{id:'pasca-bowow',name:'Pasca Bowow',role:'Presiden',presetId:'v15-prabowo-inspired',personality:'Usulan warga saya dengar. Keputusannya tetap lewat meja saya.',home:{x:-5,y:.615,z:-.1,yaw:0},index:0,stationary:true},
    {id:'bu-rani',name:HOME_LAYOUT.clerk.name,role:HOME_LAYOUT.clerk.role,presetId:'v15-laras',personality:'Selamat datang! Kamar dasarmu sudah disiapkan di Wisma Warga. Bantu antar paket perlengkapan ini ke sana, lalu tanaman sambutannya boleh kamu taruh di kamar. Tekan tombol tugas untuk mulai.',home:{x:HOME_LAYOUT.clerk.x,z:HOME_LAYOUT.clerk.z,yaw:0},index:1,stationary:true},
    ...[
      ['ida','Bu Ida','Penjaga toko','v15-bu-ratna',...frontage('sembako'),'Gula ada. Kembalian receh sedang keliling kota.'],
      ['hadi','Pak Hadi','Tukang kebun','v15-pak-hadi',...frontage('taman'),'Lewat jalan setapak, ya. Rumputnya baru saya siram.'],
      ['mira','Mira','Pustakawan','v15-mira',...frontage('sekolah'),'Perpustakaan buka begitu kuncinya ketemu.'],
      ['bayu','Bayu','Kurir kota','v15-bayu',29,10,'Paketmu aman. Saya yang sedang mencari alamat.'],
      ['ayu','Ayu','Pelatih warga','v15-ayu',...frontage('stadion'),'Pemanasan dulu, satu putaran saja!'],
      ['danu','Danu','Penjaga kompleks','v15-danu',garden.entry.x+2,garden.entry.z,'Nomor rumah ada di papan depan.'],
    ].map(([id,name,role,presetId,x,z,personality],i)=>({id,name,role,presetId,personality,home:{x,z,yaw:0},index:i+2}))];
}

/** No WebGL/browser globals are touched until mount. events accepts either an
 * AbortSignal or AbortController; all owned DOM/GPU resources are released. */
export async function mountRepublicOpenWorld({canvas,city,entry,events,apiUrl,activeCitizen,onState=()=>{},onError=()=>{}}={}){
  if(!canvas?.parentElement)throw new Error('Kanvas peta jelajah tidak tersedia.');
  const destination=worldDestination(city),cityId=destination.id,abort=new AbortController(),signal=abort.signal,external=events?.signal||events;
  let disposed=false,raf=0,player=null,playerVersion=0,phase=getWorldPhase(),yaw=0,pitch=.34,zoom=7.2,lastTime=0,lastState=0,lastLabels=0,lastPopulation=0,lastPresence=0,presenceBusy=false,presenceEpoch=0,nearby=null,swapCitizen=activeCitizen,chatTarget=null,chatAfter=0,canChat=false;
  const presence=createRepublicPresence({apiUrl});
  let presencePromise=null,home=null,interior=false;
  const start=Array.isArray(entry)?{x:entry[0],z:entry[1]}:entry||destination.spawn;
  const position={x:Number.isFinite(+start.x)?+start.x:destination.spawn.x,z:Number.isFinite(+start.z)?+start.z:destination.spawn.z,y:0};
  position.y=terrainHeight(position.x,position.z,cityId);
  yaw=Number.isFinite(+start.cameraYaw)?+start.cameraYaw:0;
  const parent=canvas.parentElement,oldPosition=parent.style.position,oldTouch=canvas.style.touchAction,oldTabIndex=canvas.getAttribute('tabindex');
  if(getComputedStyle(parent).position==='static')parent.style.position='relative';canvas.style.touchAction='none';canvas.tabIndex=0;canvas.setAttribute('aria-label',`Jelajah ${destination.name}. WASD untuk berjalan, Shift berlari, geser untuk memutar kamera.`);
  const ui=document.createElement('div');ui.className='republic-world-overlay';parent.append(ui);
  const style=document.createElement('style');style.textContent=WORLD_HUD_CSS;ui.append(style);
  const topActions=parent.querySelector('.explore-top-actions'),toolsMenu=document.createElement('details');toolsMenu.className='rw-tools';
  if(topActions){const summary=document.createElement('summary');summary.textContent='Alat';summary.setAttribute('aria-label','Alat jelajah, avatar, musik dan rekam');topActions.before(toolsMenu);toolsMenu.append(summary,topActions);}
  function disposeHud(){if(topActions&&toolsMenu.parentNode)toolsMenu.before(topActions);toolsMenu.remove();parent.classList.remove('rw-hud-active');delete parent.dataset.hudPhone;delete parent.dataset.hudLandscape;delete parent.dataset.hudTouch;for(const property of Array.from({length:parent.style.length},(_,index)=>parent.style.item(index)))if(property.startsWith('--rw-'))parent.style.removeProperty(property);}
  const labels=document.createElement('div');ui.append(labels);
  const hint=document.createElement('div');hint.className='rw-hint';hint.textContent='WASD / panah · Shift lari · Seret kamera · Gulir zoom · E sapa';ui.append(hint);
  const waypointGuide=document.createElement('div');waypointGuide.className='rw-waypoint-guide';waypointGuide.hidden=true;waypointGuide.innerHTML='<b aria-hidden="true">↑</b><span></span>';ui.append(waypointGuide);
  const waypointLabel=document.createElement('div');waypointLabel.className='rw-waypoint-label';waypointLabel.textContent='◆ PINTU WISMA WARGA';waypointLabel.hidden=true;labels.append(waypointLabel);
  const onlineBadge=document.createElement('div');onlineBadge.className='rw-online';onlineBadge.setAttribute('role','status');onlineBadge.textContent=swapCitizen?.id?'Mencari warga online…':'Masuk sebagai warga untuk bertemu pemain lain.';ui.append(onlineBadge);
  const loading=document.createElement('div');loading.className='rw-loading';loading.setAttribute('role','status');loading.textContent='Membuka dunia dan karakter…';ui.append(loading);
  const talk=document.createElement('button');talk.className='rw-talk';talk.hidden=true;ui.append(talk);
  const card=document.createElement('section');card.className='rw-card';card.hidden=true;card.setAttribute('aria-live','polite');ui.append(card);
  const pad=document.createElement('div');pad.className='rw-touch-pad';pad.setAttribute('aria-label','Joystick jalan');const knob=document.createElement('div');knob.className='rw-touch-knob';pad.append(knob);ui.append(pad);
  const runButton=document.createElement('button');runButton.className='rw-run';runButton.textContent='LARI';ui.append(runButton);
  const zoomControls=document.createElement('div');zoomControls.className='rw-zoom';zoomControls.setAttribute('role','group');zoomControls.setAttribute('aria-label','Zoom kamera');
  const zoomIn=document.createElement('button'),zoomOut=document.createElement('button'),zoomValue=document.createElement('output');
  zoomIn.type=zoomOut.type='button';zoomIn.textContent='+';zoomOut.textContent='−';zoomIn.setAttribute('aria-label','Perbesar tampilan');zoomOut.setAttribute('aria-label','Perkecil tampilan');zoomIn.title='Perbesar (+)';zoomOut.title='Perkecil (−)';zoomValue.setAttribute('aria-live','polite');zoomControls.append(zoomIn,zoomValue,zoomOut);ui.append(zoomControls);
  function setZoom(value){zoom=clampWorldZoom(value);zoomValue.textContent=zoom.toFixed(1)+' m';zoomIn.disabled=zoom<=WORLD_ZOOM_BOUNDS.min;zoomOut.disabled=zoom>=WORLD_ZOOM_BOUNDS.max;}setZoom(zoom);
  const listen=(target,type,callback,options={})=>target?.addEventListener(type,callback,{...options,signal});
  listen(zoomIn,'click',()=>setZoom(zoom/1.22));listen(zoomOut,'click',()=>setZoom(zoom*1.22));
  const overviewButton=document.createElement('button');overviewButton.type='button';overviewButton.textContent='Lihat seluruh kota';topActions?.append(overviewButton);
  listen(overviewButton,'click',()=>{setZoom(zoom>100?7.2:Math.ceil(cityOverviewDistance()));toolsMenu.open=false;});
  const scene=new THREE.Scene();scene.background=new THREE.Color('#80c9ed');scene.fog=new THREE.Fog('#80c9ed',260,1500);
  const wildlife=createCityWildlife(scene,terrainHeight);
  const cycleButton=document.createElement('button');
  cycleButton.type='button';cycleButton.className='rw-bike';cycleButton.hidden=true;cycleButton.textContent='Naik sepeda';ui.append(cycleButton);
  const cycle=new THREE.Group();scene.add(cycle);cycle.visible=false;
  const tire=new THREE.TorusGeometry(.33,.046,8,24);
  const rod=new THREE.CylinderGeometry(.035,.035,1,8);
  const rubber=new THREE.MeshStandardMaterial({color:'#293930'});
  const enamel=new THREE.MeshStandardMaterial({color:'#ce6949'});
  for(const z of [-.57,.57]){
    const wheel=new THREE.Mesh(tire,rubber);wheel.rotation.y=Math.PI/2;wheel.position.set(0,.34,z);cycle.add(wheel);
  }
  function tube(start,end){
    const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),delta=b.clone().sub(a);
    const bar=new THREE.Mesh(rod,enamel);bar.position.copy(a).lerp(b,.5);bar.scale.y=delta.length();
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());cycle.add(bar);
  }
  const rear=[0,.34,-.57],pedal=[0,.3,-.06],saddle=[0,.78,-.22],stem=[0,.83,.4];
  for(const [a,b] of [[rear,pedal],[rear,saddle],[saddle,pedal],[pedal,stem],[saddle,stem],[stem,[0,.34,.57]],[stem,[0,.98,.43]],[[-.21,.98,.43],[.21,.98,.43]],[saddle,[0,.78,-.38]]])tube(a,b);
  const saddleMesh=new THREE.Mesh(new THREE.BoxGeometry(.26,.1,.32),rubber);
  saddleMesh.position.set(0,.79,-.22);cycle.add(saddleMesh);
  const battery=new THREE.Mesh(new THREE.BoxGeometry(.18,.24,.42),rubber);
  battery.position.set(0,.48,-.08);battery.visible=false;cycle.add(battery);
  const crank=new THREE.Group();crank.position.set(0,.3,-.06);cycle.add(crank);
  const pedals=new THREE.BoxGeometry(.14,.05,.14);
  for(const side of [-1,1]){const footrest=new THREE.Mesh(pedals,rubber);footrest.position.set(side*.15,0,side*.145);crank.add(footrest);}
  let cycling=false,parked=null,bikeOwner=0,riderPose=null,crankAngle=0;
  function parkBike(point,entryAt=home?.lastEntryAt?.()||null){
    if(!point)return;cycling=false;parked={layout:4,entryAt,x:point.x,z:point.z,yaw:player?.figure.rotation.y||0};
    try{localStorage.setItem('semesta:bicycle:'+swapCitizen.id,JSON.stringify(parked));}catch{}
  }
  function parkAtHome(door,entryAt){if(door)parkBike({x:door.x+1.65,z:door.z},entryAt);}
  function toggleBike(){
    if(!player||interior||publicDialog||!home?.hasBicycle())return;
    if(cycling)parkBike(position);
    else {cycling=true;crankAngle=0;}
    toolsMenu.open=false;canvas.focus({preventScroll:true});
  }
  listen(cycleButton,'click',toggleBike);

  const camera=new THREE.PerspectiveCamera(48,1,.08,4500),resources={geometries:new Set(),materials:new Set(),textures:new Set()};
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}catch(error){disposeHud();ui.remove();parent.style.position=oldPosition;canvas.style.touchAction=oldTouch;throw error;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const hemisphere=new THREE.HemisphereLight('#d5edff','#344c3b',1.4);scene.add(hemisphere);const daySky=new THREE.Color('#80c9ed'),nightSky=new THREE.Color('#101e3a');
  const sun=new THREE.DirectionalLight('#fff1d7',3.2);sun.position.set(20,35,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-26;sun.shadow.camera.right=26;sun.shadow.camera.top=26;sun.shadow.camera.bottom=-26;sun.shadow.camera.near=1;sun.shadow.camera.far=100;sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
  let placements=getSharedWorldSnapshot()?.placements||{},placementKey=JSON.stringify(placements);
  let park=housingPark(placements),cityFacilities=CIVIC_FACILITIES.map(f=>placed(f,placements)),storyLots=publicStoryHomes(placements);
  const neighborhood=createSubsidyNeighborhood(scene);
  let publicPlots=getSharedWorldSnapshot()?.starterPlots||[];
  function overviewBounds(){
    const b={left:PUBLIC_SITEPLAN_BOUNDS.minX,right:PUBLIC_SITEPLAN_BOUNDS.maxX,back:PUBLIC_SITEPLAN_BOUNDS.minZ,front:PUBLIC_SITEPLAN_BOUNDS.maxZ};
    for(const p of [...publicPlots,...cityFacilities,...storyLots]){const w=(p.width||24)/2+2,d=(p.depth||24)/2+2;b.left=Math.min(b.left,p.x-w);b.right=Math.max(b.right,p.x+w);b.back=Math.min(b.back,p.z-d);b.front=Math.max(b.front,p.z+d);}
    return b;
  }
  let cityBounds=overviewBounds();
  function cityOverviewDistance(){
    if(cityId!=='jakarta')return 540;
    return 1.22*Math.max(cityBounds.front-cityBounds.back,(cityBounds.right-cityBounds.left)/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
  }
  let activeCivicRoads=[];
  neighborhood.setPlots(publicPlots,activeCivicRoads);
  neighborhood.update(position.x,position.z);
  if(worldFloorHeight(position.x,position.z,{surfaces:neighborhood.surfaces,city:cityId})<-.17){
    Object.assign(position,destination.spawn);neighborhood.update(position.x,position.z);
  }
  const reservedPoint=(x,z)=>Math.abs(x-park.x)<11&&Math.abs(z-park.z)<9
    ||neighborhood.reserved(x,z)||cityFacilities.some(f=>Math.abs(x-f.x)<f.width/2+3&&Math.abs(z-f.z)<f.depth/2+3)
    ||storyLots.some(h=>Math.abs(x-h.x)<6&&Math.abs(z-h.z)<6)
    ||DEVELOPMENT_ROADS.some(r=>x>=Math.min(r.from[0],r.to[0])-r.width/2-2&&x<=Math.max(r.from[0],r.to[0])+r.width/2+2
      &&z>=Math.min(r.from[1],r.to[1])-r.width/2-2&&z<=Math.max(r.from[1],r.to[1])+r.width/2+2);
  const context=createCapitalContext({parent:scene,...resources,phase,includeCore:true,heightAt:terrainHeight,city:cityId,reservedPoint,parks:PUBLIC_PARKS});
  const terrain=createRepublicTerrainStream({parent:scene,city:cityId,reservedPoint,reservedBounds:[STORY_NEIGHBORHOOD,{minX:HOME_LAYOUT.x-HOME_LAYOUT.width/2-3,maxX:HOME_LAYOUT.x+HOME_LAYOUT.width/2+3,minZ:HOME_LAYOUT.z-HOME_LAYOUT.depth/2-3,maxZ:HOME_LAYOUT.entrance.z+3}]});terrain.update(position.x,position.z);context.setDetailBounds(terrain.bounds);
  const waypointMarker=new THREE.Group();waypointMarker.position.set(HOME_LAYOUT.entrance.x,terrainHeight(HOME_LAYOUT.entrance.x,HOME_LAYOUT.entrance.z,cityId)+.16,HOME_LAYOUT.entrance.z);waypointMarker.visible=false;scene.add(waypointMarker);
  const waypointRingGeometry=new THREE.RingGeometry(.8,1.2,32),waypointRingMaterial=new THREE.MeshBasicMaterial({color:'#ffe7a4',transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false});resources.geometries.add(waypointRingGeometry);resources.materials.add(waypointRingMaterial);
  const waypointRing=new THREE.Mesh(waypointRingGeometry,waypointRingMaterial);waypointRing.rotation.x=-Math.PI/2;waypointMarker.add(waypointRing);
  const waypointBeamGeometry=new THREE.CylinderGeometry(.07,.45,5,12,1,true),waypointBeamMaterial=new THREE.MeshBasicMaterial({color:'#ffe7a4',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide});resources.geometries.add(waypointBeamGeometry);resources.materials.add(waypointBeamMaterial);
  const waypointBeam=new THREE.Mesh(waypointBeamGeometry,waypointBeamMaterial);waypointBeam.position.y=2.5;waypointMarker.add(waypointBeam);
  const civicResources={geometries:new Set(),materials:new Set(),textures:new Set()};
  function releaseCivic(){civic?.dispose();civic=null;for(const items of Object.values(civicResources)){for(const item of items)item.dispose();items.clear();}}
  let civic=null,civicColliders=[],civicSurfaces=[];
  function applyCivicFacilities(facilities=[]){
    if(disposed)return;
    const built=new Set(facilities.filter(f=>f.city==='jakarta'&&f.status==='built').map(f=>f.id));
    activeCivicRoads=built.size?DEVELOPMENT_ROADS:[];
    if(neighborhood.setPlots(publicPlots,activeCivicRoads))neighborhood.update(position.x,position.z);
    if(built.size&&!civic)civic=createCivicFacilities({parent:scene,...civicResources,facilities:cityFacilities,roads:DEVELOPMENT_ROADS,park,urban:true,heightAt:terrainHeight});
    if(civic){civic.setHousingLights(publicPlots);civic.root.visible=!!built.size;civic.apply(Object.fromEntries(cityFacilities.map(f=>[f.id,built.has(f.id)?1:0])));}
    civicSurfaces=cityFacilities.filter(f=>built.has(f.id)).map(f=>({minX:f.x-f.width/2,maxX:f.x+f.width/2,minZ:f.z-f.depth/2,maxZ:f.z+f.depth/2,y:civic.buildings.get(f.id).base}));
    civicColliders=cityFacilities.filter(f=>built.has(f.id)&&f.category!=='park').map(f=>({minX:f.x-f.width*.39,maxX:f.x+f.width*.39,minZ:f.z-(f.id==='stadion'?f.depth*.44:f.depth*.325),maxZ:f.z+(f.id==='stadion'?f.depth*.44:f.depth*.325),minY:terrainHeight(f.x,f.z)-.5,maxY:terrainHeight(f.x,f.z)+30,name:'Fasilitas '+f.name}));
  }
  let storyHomes=createStoryHomes({scene,city:'jakarta',placements});
  const economy=mountCitizenEconomy({nav:parent.querySelector('.explore-map-nav'),apiUrl,getFacilities:()=>cityFacilities,
    getPosition:()=>position,getHome:()=>home?.getDoor(),beforeAction:()=>syncPresence({fresh:true}),signal,
    onRide:()=>{if(!cycling)toggleBike();},
    onChange(data){
      window.dispatchEvent(new CustomEvent('semesta:residence-change',{detail:{citizenId:data.citizenId,unit:data.residenceUnit}}));
      window.dispatchEvent(new Event('semesta:wallet-change'));
      void home?.refresh();
      applyHousing(publicPlots.map(p=>p.number===data.citizenId?{...p,awning:data.awning,sign:data.sign}:p));
    },
    onEnter:unit=>openBuildingRoom({id:'flat-'+unit,name:'Hunian Jakartawa · JR-'+unit,service:'Unit pribadi'},null,true)
  });
  const market=mountMarketOrders({nav:parent.querySelector('.explore-map-nav'),apiUrl,getFacilities:()=>cityFacilities,getPosition:()=>position,
    beforeAction:()=>syncPresence({fresh:true}),onPaid:()=>{void home?.refresh();window.dispatchEvent(new Event('semesta:wallet-change'));},signal});
  const construction=mountConstruction({scene,ui,canvas,getPosition:()=>position,getCitizen:()=>swapCitizen,getYaw:()=>player?.figure.rotation.y||0,getCameraYaw:cameraHeading,apiUrl,events:signal,beforeAction:async()=>{if(!await syncPresence({fresh:true}))throw new Error('Posisi belum tersinkron. Coba lagi saat koneksi kembali.');}});
  position.y=worldFloorHeight(position.x,position.z,{surfaces:[...context.surfaces,...neighborhood.surfaces],city:cityId});
  const roster=worldResidents(cityId,placements),residents=new Map(),pending=new Set(),failed=new Set(),peers=new Map(),peerPending=new Set(),peerData=new Map();let desired=new Set(),populationEpoch=0;
  const chatPanel=document.getElementById('citizenChat'),chatLog=document.getElementById('citizenChatLog'),chatStatus=document.getElementById('citizenChatStatus'),chatInput=document.querySelector('#citizenChatForm input[name="message"]'),chatSend=document.querySelector('#citizenChatForm button[type="submit"]');
  const keys=new Set(),stick={x:0,z:0},pointer=new Map();let stickId=null,runTouch=false,pinchDistance=0,dragged=0;
  if(window.matchMedia?.('(pointer:coarse)').matches)hint.textContent='Joystick jalan · Tombol LARI · Seret kamera · Cubit zoom';
  const temp=new THREE.Vector3(),headPoint=new THREE.Vector3(),cameraTarget=new THREE.Vector3(),desiredCamera=new THREE.Vector3(),raycaster=new THREE.Raycaster();let width=1,height=1;
  const makeLabel=(name,role,self=false)=>{const e=document.createElement('div');e.className='rw-label';e.hidden=true;e.dataset.self=String(self);e.textContent=name;const small=document.createElement('small');small.textContent=role;e.append(small);labels.append(e);return e;};
  let playerLabel=makeLabel(activeCitizen?.display_name||activeCitizen?.name||'Tamu','',true);
  function currentWaypoint(){
    const delivery=economy.target()||market.target();if(delivery)return delivery;
    const work=home?.opportunity();if(!work?.carrying)return null;
    const t=work.target;return {...t,label:t.x===HOME_LAYOUT.entrance.x&&t.z===HOME_LAYOUT.entrance.z?'Wisma Warga':'Rumahmu'};
  }
  function state(){return {city:cityId,phase,position:{x:position.x,y:position.y,z:position.z},yaw:player?.figure.rotation.y??0,cameraYaw:yaw,zoom,waypoint:currentWaypoint(),nearby:nearby?{id:nearby.id,name:nearby.name,role:nearby.role}:null,loadedChunks:terrain.count,npcsVisible:residents.size,onlineVisible:peers.size};}
  function collisionResources(){return {colliders:[...context.colliders,...civicColliders,...storyHomes.colliders,...neighborhood.colliders,...terrain.colliders,...construction.geometry.colliders,...(home?.geometry.colliders||[]),...[...residents.values()].map(c=>({x:c.actor.figure.position.x,z:c.actor.figure.position.z,radius:.28,maxY:c.actor.figure.position.y+1.8}))],surfaces:[...context.surfaces,...civicSurfaces,...neighborhood.surfaces,...construction.geometry.surfaces,...(home?.geometry.surfaces||[])],city:cityId};}
  const worldOccluders=()=>[...context.occluders,...(civic?.nearOccluders(position.x,position.z)||[]),...storyHomes.occluders,...neighborhood.occluders,...construction.geometry.occluders,...(home?.geometry.occluders||[])];
  function showCitizen(citizen=nearby){
    if(!citizen)return;card.replaceChildren();const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','Tutup profil warga');close.onclick=()=>{card.hidden=true;canvas.focus({preventScroll:true});};
    const name=document.createElement('h3');name.textContent=citizen.name;const role=document.createElement('small');role.textContent=citizen.role;
    const text=document.createElement('p');text.textContent=citizen.personality||'Warga pertama Republik Wkwkwk. Usulan dan cerita baru menanti di sini.';
    card.append(close,name,role,text);card.hidden=false;
  }
  function closeChat(){chatPanel.hidden=true;chatTarget=null;chatAfter=0;canChat=false;chatSend.disabled=true;chatStatus.classList.remove('error');}
  function clearPeers(){for(const peer of peers.values()){peer.label.remove();disposeAvatar(peer.actor);}peers.clear();peerData.clear();onlineBadge.textContent=swapCitizen?.id?'Belum ada warga lain di sekitar.':'Masuk sebagai warga untuk bertemu pemain lain.';}
  function appendMessages(messages){
    for(const message of messages||[]){const id=Number(message.id)||0;if(!id||chatLog.querySelector(`[data-message-id="${id}"]`))continue;
      chatLog.querySelector('.citizen-chat-empty')?.remove();const bubble=document.createElement('article');bubble.className=`citizen-chat-message${Number(message.sender_id)===Number(swapCitizen?.id)?' mine':''}`;bubble.dataset.messageId=String(id);
      const by=document.createElement('b');by.textContent=Number(message.sender_id)===Number(swapCitizen?.id)?'KAMU':message.sender_name||chatTarget?.name||'WARGA';const body=document.createElement('span');body.textContent=message.message||'';bubble.append(by,body);chatLog.append(bubble);chatAfter=Math.max(chatAfter,id);
    }
    chatLog.scrollTop=chatLog.scrollHeight;
  }
  function openChat(peer){
    if(!swapCitizen?.id){document.getElementById('profileButton')?.click();return;}
    chatTarget={id:peer.id,name:peer.name};chatAfter=0;canChat=false;chatLog.replaceChildren();const empty=document.createElement('p');empty.className='citizen-chat-empty';empty.textContent='Sapa warga yang kamu temui di sini.';chatLog.append(empty);
    document.getElementById('citizenChatName').textContent=peer.name;chatStatus.textContent='Menghubungkan obrolan…';chatStatus.classList.remove('error');chatSend.disabled=true;card.hidden=true;chatPanel.hidden=false;chatInput.focus({preventScroll:true});lastPresence=0;void syncPresence();
  }
  function removePeer(id){const peer=peers.get(id);if(!peer)return;peer.label.remove();disposeAvatar(peer.actor);peers.delete(id);}
  async function mountPeer(data,epoch){
    const id=Number(data.id);if(peerPending.has(id))return;peerPending.add(id);
    try{const config=worldAvatarConfig(data);await loadAvatarProfile(config.profileId);const target=peerData.get(id);if(disposed||epoch!==presenceEpoch||!target||target.signature!==data.signature)return;
      const actor=createHumanModel(THREE,{avatarConfig:config});const y=worldFloorHeight(target.x,target.z,{surfaces:context.surfaces,city:cityId});actor.figure.position.set(target.x,y,target.z);scene.add(actor.figure);
      const label=makeLabel(target.name,'Warga online');peers.set(id,{actor,label,target,signature:target.signature});
    }catch(error){if(!disposed)console.warn('Avatar warga online belum dapat dimuat.',error);}finally{peerPending.delete(id);}
  }
  function updatePeers(players,epoch){
    const nearbyPlayers=(Array.isArray(players)?players:[]).filter(p=>Number.isFinite(+p.id)&&Number.isFinite(+p.x)&&Number.isFinite(+p.z)&&Number(p.id)!==Number(swapCitizen?.id)).sort((a,b)=>Number(a.distance)-Number(b.distance)).slice(0,12);
    const wanted=new Set(nearbyPlayers.map(p=>Number(p.id)));
    for(const id of peerData.keys())if(!wanted.has(id)){peerData.delete(id);removePeer(id);}
    for(const item of nearbyPlayers){const id=Number(item.id),signature=JSON.stringify(item.avatar_config||item.avatar||''),target={id,name:String(item.displayName||'Warga'),x:Number(item.x),z:Number(item.z),signature,avatar_config:item.avatar_config,avatar:item.avatar};peerData.set(id,target);
      const peer=peers.get(id);if(peer&&peer.signature!==signature)removePeer(id);else if(peer){peer.target=target;peer.label.firstChild.textContent=target.name;}
      if(!peers.has(id))void mountPeer(target,epoch);
    }
    onlineBadge.textContent=nearbyPlayers.length?`${nearbyPlayers.length} warga online di sekitar`:'Belum ada warga lain di sekitar.';
  }
  async function syncPresence({fresh=false}={}){
    if(disposed||!swapCitizen?.id)return null;
    if(presencePromise){if(!fresh)return presencePromise;await presencePromise;if(disposed||!swapCitizen?.id)return null;}
    presenceBusy=true;const epoch=presenceEpoch;
    presencePromise=(async()=>{try{const data=await presence.sync({region:publicDialog?'public-building':'world',x:position.x,z:position.z,targetId:chatTarget?.id||0,after:chatAfter,signal});if(disposed||epoch!==presenceEpoch)return null;
      if(interior||publicDialog)return data;
      updatePeers(data.players,epoch);
      if(chatTarget&&!chatPanel.hidden){appendMessages(data.messages);canChat=!!data.canChat;chatSend.disabled=!canChat;chatStatus.textContent=canChat?'Kalian berdekatan · pesan masuk langsung.':'Dekati lagi warga ini untuk mengobrol.';chatStatus.classList.toggle('error',!canChat);}
      return data;
    }catch(error){if(!disposed&&error.name!=='AbortError'){onlineBadge.textContent=error.message;chatStatus.textContent=error.message;chatStatus.classList.add('error');chatSend.disabled=true;}return null;}
    finally{presenceBusy=false;presencePromise=null;}})();
    return presencePromise;
  }
  listen(talk,'click',()=>nearby?.kind==='player'?openChat(nearby):showCitizen());
  listen(document.getElementById('citizenChatClose'),'click',()=>closeChat());
  listen(document.getElementById('citizenChatForm'),'submit',async event=>{
    event.preventDefault();if(!chatTarget||!canChat||!chatInput.value.trim())return;const message=chatInput.value.trim();chatSend.disabled=true;
    try{const result=await presence.send({targetId:chatTarget.id,message,signal});if(disposed)return;appendMessages([result.message]);chatInput.value='';chatStatus.textContent='Pesan terkirim.';chatStatus.classList.remove('error');}
    catch(error){if(!disposed){chatStatus.textContent=error.message;chatStatus.classList.add('error');}}
    finally{if(!disposed){chatSend.disabled=!canChat;chatInput.focus({preventScroll:true});}}
  });
  async function replacePlayer(citizen){
    const version=++playerVersion,previousId=Number(swapCitizen?.id)||0,nextId=Number(citizen?.id)||0;swapCitizen=citizen;economy.setCitizen(cityId==='jakarta'?nextId:0);market.setCitizen(cityId==='jakarta'?nextId:0);
    if(previousId!==nextId){if(publicDialog)closeBuilding();presenceEpoch++;clearPeers();closeChat();lastPresence=0;if(previousId&&!nextId)void presence.leave().catch(()=>{});}
    const config=worldAvatarConfig(citizen);
    await loadAvatarProfile(config.profileId);if(disposed||version!==playerVersion)return;
    const next=createHumanModel(THREE,{avatarConfig:config});next.figure.position.set(position.x,position.y,position.z);next.figure.rotation.y=player?.figure.rotation.y??(Number.isFinite(+start.yaw)?+start.yaw:Math.PI);scene.add(next.figure);disposeAvatar(player);player=next;riderPose=createCitizenActivityPose(next);
    playerLabel.remove();playerLabel=makeLabel(citizen?.display_name||citizen?.name||'Tamu','',true);loading.remove();
  }
  function applyPhase(value){
    phase=normalizeWorldPhase(value);context.setPhase(phase);doors=rebuildDoors();
    // A completed slab can appear under the player when inspecting a phase.
    position.y=worldFloorHeight(position.x,position.z,collisionResources());
    player?.figure.position.set(position.x,position.y,position.z);onState(state());
  }
  function teleport(point){
    if(interior||!point||!Number.isFinite(+point.x)||!Number.isFinite(+point.z))return false;
    neighborhood.update(+point.x,+point.z);
    const y=worldFloorHeight(+point.x,+point.z,collisionResources());if(y<-.17){neighborhood.update(position.x,position.z);return false;}
    Object.assign(position,{x:+point.x,z:+point.z,y});terrain.update(position.x,position.z);context.setDetailBounds(terrain.bounds);
    position.y=worldFloorHeight(position.x,position.z,collisionResources());
    player?.figure.position.set(position.x,position.y,position.z);lastPopulation=0;onState(state());return true;
  }
  function focusCitizen(id){const c=roster.find(c=>c.id===id||c.name===id||c.presetId===id);if(!c)return false;teleport({x:c.home.x+2,z:c.home.z+3.2});yaw=.35;setZoom(5.3);showCitizen(c);return true;}
  async function populate(){
    if(disposed)return;const epoch=++populationEpoch;
    const nearest=roster.map(c=>({c,d:Math.hypot(position.x-c.home.x,position.z-c.home.z)})).filter(item=>item.d<43).sort((a,b)=>a.d-b.d).slice(0,WORLD_RESIDENT_LIMIT);
    desired=new Set(nearest.map(item=>item.c.id));
    for(const [id,entry] of residents)if(!desired.has(id)){entry.label.remove();disposeAvatar(entry.actor);residents.delete(id);}
    for(const {c} of nearest){
      if(residents.has(c.id)||pending.has(c.id)||failed.has(c.id))continue;pending.add(c.id);
      try{
        const preset=presetMap.get(c.presetId);if(!preset)throw new Error('Preset warga tidak tersedia: '+c.name);
        await loadAvatarProfile(preset.config.profileId);if(disposed||!desired.has(c.id))continue;
        const actor=createHumanModel(THREE,{avatarConfig:{...preset.config,presetId:c.presetId}});actor.figure.position.set(c.home.x,c.home.y??worldFloorHeight(c.home.x,c.home.z,{surfaces:context.surfaces,city:cityId}),c.home.z);actor.figure.rotation.y=c.home.yaw;scene.add(actor.figure);
        actor.mixer.setTime(c.index*.73);const label=makeLabel(c.name,'');label.dataset.kind='npc';residents.set(c.id,{...c,actor,label});
      }catch(error){if(!disposed){failed.add(c.id);console.warn('Karakter warga belum dapat dibuka.',c.name,error);}}
      finally{pending.delete(c.id);}
      // Yield before another large skeleton clone. A rapid route change cancels
      // stale work; already cached profile data can be reused by the next batch.
      await new Promise(resolve=>setTimeout(resolve,0));if(disposed||epoch!==populationEpoch)break;
    }
  }
  function resize(){const box=canvas.getBoundingClientRect();width=Math.max(1,box.width);height=Math.max(1,box.height);applyWorldHudLayout(parent,width,height,{coarse:globalThis.matchMedia?.('(any-pointer: coarse)').matches||false});renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const paused=()=>document.body.classList.contains('production-viewer-open')||!!document.querySelector('dialog[open],#avatarCustomizer:not([hidden])');
  const formTarget=e=>e.target?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]');
  const runControl=bindRunToggle(runButton,{signal,isPaused:()=>interior||paused(),onChange:value=>runTouch=value});
  const resetMovement=()=>{keys.clear();runControl.reset();stick.x=stick.z=0;stickId=null;knob.style.transform='';pointer.clear();pinchDistance=0;};
  const parcel=createWelcomeParcel({scene});
  const inertNodes=new Map();
  const entranceButton=document.createElement('button');entranceButton.type='button';entranceButton.className='rw-talk rw-door';entranceButton.hidden=true;ui.append(entranceButton);
  let counterDoors=[],counterTab='',publicDoor=null,publicRoom=null,publicDialog=null;
  function rebuildDoors(){
    const built=new Set((getSharedWorldSnapshot()?.facilities||[]).filter(f=>f.status==='built'&&f.city==='jakarta').map(f=>f.id));
    const doors=cityFacilities.filter(f=>built.has(f.id)).map(f=>({...f,door:civicDoor(f)}));
    counterDoors=doors.filter(f=>f.id==='bengkel'||f.id==='pasar');
    if(phase==='after-day2')for(const [id,name] of [['koplak','Koplak Desa'],['sppg','Dapur SPPG']])doors.push({id,name,category:id==='koplak'?'economy':'office',door:CAPITAL_LAYOUT[id].entrance});
    for(const h of storyLots)doors.push({id:h.id,name:'Rumah '+h.name,service:'Ruang tamu',door:houseEntry(h,5.2)});
    for(const p of publicPlots)doors.push({id:'subsidy-'+p.number,owner:p.number,name:'Rumah @'+p.username,service:'Ruang tamu',door:houseEntry(p)});
    for(const p of getSharedWorldSnapshot()?.projects||[])if(p.status==='completed')doors.push({id:p.id,name:p.name,service:'Rumah contoh',door:{x:p.position.x,z:p.position.z+3.4}});
    return doors;
  }
  let doors=rebuildDoors();
  function closeBuilding(){
    publicRoom?.dispose();publicRoom=null;publicDialog?.remove();publicDialog=null;resetMovement();lastTime=0;lastPresence=0;
    canvas.focus({preventScroll:true});
  }
  function enterBuilding(){
    if(publicDialog)return false;
    if(counterTab){economy.open(counterTab);return true;}
    if(!publicDoor)return false;
    if(publicDoor.id==='hunian'&&economy.entranceUnit()){economy.enterResidence();return true;}
    const service=cityService(publicDoor.id);
    if(!serviceOpen(service,currentRepublicLight()))return true;
    return openBuildingRoom(publicDoor,service,false);
  }
  function openBuildingRoom(f,service,suite){
    resetMovement();card.hidden=true;closeChat();lastPresence=0;
    publicDialog=document.createElement('dialog');publicDialog.className='city-interior';publicDialog.setAttribute('aria-label',f.name);
    publicDialog.innerHTML='<header><div><strong></strong><small></small></div><button class="ch-exit" type="button">Keluar gedung</button></header><div class="ch-room-stage"><canvas aria-label="Jelajahi bagian dalam bangunan"></canvas><small class="ch-walk-help">WASD / panah · Ketuk lantai untuk berjalan</small></div>';
    publicDialog.querySelector('strong').textContent=f.name;publicDialog.querySelector('small').textContent=service?service.schedule:f.service||'Ruang penerimaan';
    const counterTabs={hunian:'flats',agro:'work',gudang:'work',pasar:'stall',sembako:'work',bengkel:'vehicles'};
    if(swapCitizen?.id&&counterTabs[f.id]){
      const counter=document.createElement('button');counter.type='button';counter.className='ch-exit';
      counter.textContent=f.id==='bengkel'?'Lihat kendaraan':f.id==='pasar'?'Buka lapak warga':'Ke loket ekonomi';
      counter.onclick=()=>{closeBuilding();economy.open(counterTabs[f.id]);};
      publicDialog.querySelector('header').append(counter);
    }
    if(suite){
      parkBike({x:position.x+1.65,z:position.z});
      const bar=document.createElement('footer');bar.className='city-service-desk';
      for(const [activity,title] of [['rest','Istirahat'],['read','Baca buku'],['tea','Seduh teh']]){
        const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=()=>publicRoom?.activity(activity);bar.append(b);
      }
      publicDialog.append(bar);
    }
    if(service){
      const bar=document.createElement('footer');bar.className='city-service-desk';
      const answer=document.createElement('span');answer.dataset.clerkAnswer='';answer.setAttribute('role','status');answer.textContent='Petugas di meja layanan.';
      const ask=document.createElement('button');ask.type='button';ask.hidden=true;ask.dataset.talkClerk='';bar.append(answer,ask);publicDialog.append(bar);
    }
    document.body.append(publicDialog);publicDialog.showModal();
    publicDialog.querySelector('button').onclick=()=>publicDialog.close();publicDialog.addEventListener('close',closeBuilding,{once:true});
    publicRoom=createCitizenRoomView({canvas:publicDialog.querySelector('canvas'),container:publicDialog.querySelector('.ch-room-stage'),facility:suite?undefined:f,kind:suite?'apartment':'room',unit:suite?Number(f.id.slice(5)):0,avatarConfig:worldAvatarConfig(swapCitizen),onError:msg=>{if(publicDialog)publicDialog.querySelector('.ch-walk-help').textContent=msg;}});
    return true;
  }
  listen(entranceButton,'click',enterBuilding);

  home=mountCitizenHome({getAvatarConfig:()=>worldAvatarConfig(swapCitizen),scene,ui,canvas,getPosition:()=>position,getCitizen:()=>swapCitizen,getYaw:()=>player?.figure.rotation.y||0,getCameraYaw:cameraHeading,apiUrl,events:signal,
    beforeAction:async()=>{if(!await syncPresence({fresh:true}))throw new Error('Posisi belum tersinkron. Coba lagi saat koneksi kembali.');},
    onInteriorChange(next,exitHome){
      const wasInside=interior;interior=next;resetMovement();card.hidden=true;closeChat();lastTime=0;presenceEpoch++;clearPeers();
      document.body.classList.toggle('citizen-home-open',next);
      if(next){
        parkAtHome(exitHome?.entrance,exitHome?.lastEntryAt);
        document.body.classList.remove('capture-mode');
        for(const node of [...parent.children,document.querySelector('.game-hud')])if(node&&node!==ui&&node!==canvas){inertNodes.set(node,node.inert);node.inert=true;}
        // The server also gates delayed heartbeats after entering a room.
        lastPresence=0;
      }else{
        for(const [node,value] of inertNodes)node.inert=value;inertNodes.clear();
        if(wasInside&&!disposed){
          if(exitHome){
            const exitPlot=exitHome.plot;
            // An owner can leave before the next public world poll arrives.
            if(!publicPlots.some(p=>p.number===exitPlot.number))applyHousing([...publicPlots,exitPlot]);
            const outward=houseEntry(exitPlot);
            teleport(exitHome.entrance);yaw=outward.cameraYaw;if(player)player.figure.rotation.y=outward.yaw;
          }else teleport({x:HOME_LAYOUT.entrance.x,z:HOME_LAYOUT.entrance.z+2});
          lastPresence=0;
        }
      }
    }});
  listen(window,'keydown',e=>{if(interior||formTarget(e)||paused())return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code)){setZoom(zoom*(['Equal','NumpadAdd'].includes(e.code)?1/1.22:1.22));e.preventDefault();}if(e.code==='KeyB'&&!e.repeat){toggleBike();e.preventDefault();}if(e.code==='KeyE'&&!e.repeat){if(home.consumeInteraction()||enterBuilding()||construction.consumeInteraction())e.preventDefault();else if(nearby?.kind==='player')openChat(nearby);else showCitizen();}if(e.code==='Escape'){card.hidden=true;closeChat();}});
  listen(window,'keyup',e=>keys.delete(e.code));listen(window,'blur',resetMovement);listen(document,'focusin',e=>{if(formTarget(e))resetMovement();});
  listen(canvas,'contextmenu',e=>e.preventDefault());
  listen(canvas,'wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(e.deltaY*.001));},{passive:false});
  listen(canvas,'pointerdown',e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});dragged=0;if(pointer.size===2){dragged=Infinity;const p=[...pointer.values()];pinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}});
  listen(canvas,'pointermove',e=>{const old=pointer.get(e.pointerId);if(!old)return;const dx=e.clientX-old.x,dy=e.clientY-old.y;dragged+=Math.abs(dx)+Math.abs(dy);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointer.size===2){const p=[...pointer.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(pinchDistance)setZoom(zoom*pinchDistance/Math.max(10,d));pinchDistance=d;}else{yaw-=dx*.006;pitch=clamp(pitch+dy*.005,.08,1.14);}});
  const release=e=>{
    if(e.type==='pointerup'&&pointer.has(e.pointerId)&&pointer.size===1&&dragged<6&&cycle.visible&&!interior&&!publicDialog){
      const box=canvas.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2);
      const picker=new THREE.Raycaster();picker.setFromCamera(p,camera);
      if((cycling||Math.hypot(position.x-parked.x,position.z-parked.z)<4)&&picker.intersectObject(cycle,true).length)toggleBike();
    }
    pointer.delete(e.pointerId);pinchDistance=0;};listen(canvas,'pointerup',release);listen(canvas,'pointercancel',release);
  const updateStick=e=>{const r=pad.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.32),dz=(e.clientY-r.top-r.height/2)/(r.height*.32),length=Math.max(1,Math.hypot(dx,dz));stick.x=dx/length;stick.z=dz/length;knob.style.transform=`translate(${stick.x*35}px,${stick.z*35}px)`;};
  listen(pad,'pointerdown',e=>{e.preventDefault();stickId=e.pointerId;pad.setPointerCapture(e.pointerId);updateStick(e);});listen(pad,'pointermove',e=>{if(e.pointerId===stickId)updateStick(e);});
  const clearStick=e=>{if(e.pointerId!==stickId)return;stickId=null;stick.x=stick.z=0;knob.style.transform='';};listen(pad,'pointerup',clearStick);listen(pad,'pointercancel',clearStick);
  listen(window,WORLD_PHASE_EVENT,e=>{if(e.detail?.source==='server')applyPhase(e.detail.phase);});
  function applyHousing(plots){
    publicPlots=plots;cityBounds=overviewBounds();doors=rebuildDoors();
    if(neighborhood.setPlots(plots,activeCivicRoads)){civic?.setHousingLights(plots);neighborhood.update(position.x,position.z);terrain.invalidate?.();}
  }
  listen(window,WORLD_STATE_EVENT,e=>{
    const next=e.detail?.placements||{},key=JSON.stringify(next);
    if(key!==placementKey){
      const own='subsidy-'+swapCitizen?.id;
      if(JSON.stringify(placements[own])!==JSON.stringify(next[own])){
        void home?.refresh();if(!cycling&&next[own])parkAtHome(houseEntry(next[own]));
      }
      placements=next;placementKey=key;park=housingPark(next);cityFacilities=CIVIC_FACILITIES.map(f=>placed(f,next));storyLots=publicStoryHomes(next);
      worldResidents(cityId,next).forEach((npc,i)=>Object.assign(roster[i].home,npc.home));
      releaseCivic();storyHomes.dispose();storyHomes=createStoryHomes({scene,city:'jakarta',placements:next});terrain.invalidate?.();
    }
    applyCivicFacilities(e.detail?.facilities);applyHousing(e.detail?.starterPlots||[]);});
  applyCivicFacilities(getSharedWorldSnapshot()?.facilities);
  listen(window,'semesta:citizen-change',e=>replacePlayer(e.detail?.citizen).catch(error=>{if(!disposed)onError(error);}));
  listen(document,'visibilitychange',()=>{lastTime=0;resetMovement();});
  function labelAt(actor,label,roleVisible=true){
    if(actor.head?.getWorldPosition)actor.head.getWorldPosition(headPoint);else actor.figure.getWorldPosition(headPoint).add(temp.set(0,1.75,0));headPoint.y+=.31;
    const distance=camera.position.distanceTo(headPoint);const projected=headPoint.clone().project(camera);
    const npc=label.dataset.kind==='npc';
    if(projected.z>1||projected.z< -1||Math.abs(projected.x)>1.06||Math.abs(projected.y)>1.05||!worldLabelVisible({distance,screenX:projected.x,self:label.dataset.self==='true',npc})){label.hidden=true;return;}
    raycaster.set(camera.position,temp.copy(headPoint).sub(camera.position).normalize());raycaster.far=distance-.25;
    const obscured=raycaster.intersectObjects(worldOccluders(),false).some(hit=>visible(hit.object)&&!(hit.object.material?.transparent&&hit.object.material.opacity<.6));
    label.hidden=obscured;if(obscured)return;label.style.left=`${(projected.x*.5+.5)*width}px`;label.style.top=`${(-projected.y*.5+.5)*height}px`;label.style.opacity=distance>35?'.72':'1';label.querySelector('small').hidden=npc||!roleVisible||distance>13;
  }
  function cameraHeading(){return Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]);}
  function updateWaypoint(){
    const target=currentWaypoint(),active=!!target&&!interior;
    waypointMarker.visible=active;waypointGuide.hidden=!active;waypointLabel.hidden=true;if(!active)return;
    const distance=Math.ceil(Math.hypot(position.x-target.x,position.z-target.z));
    waypointMarker.position.set(target.x,terrainHeight(target.x,target.z,cityId)+.16,target.z);
    waypointLabel.textContent='◆ '+target.label.toUpperCase();
    waypointGuide.querySelector('span').textContent=`${target.label} · ${distance} m`;
    waypointGuide.querySelector('b').style.transform=`rotate(${waypointBearing(position,target,cameraHeading())}rad)`;
    waypointRing.rotation.z=(performance.now()*.001)%Math.PI;
    const point=waypointMarker.position.clone().add(new THREE.Vector3(0,5.5,0)).project(camera);
    if(point.z>=-1&&point.z<=1&&Math.abs(point.x)<.88&&Math.abs(point.y)<.85){
      waypointLabel.hidden=false;waypointLabel.style.left=`${clamp((point.x*.5+.5)*width,88,width-88)}px`;
      waypointLabel.style.top=`${clamp((-point.y*.5+.5)*height,90,height-165)}px`;
    }
  }
  function tick(now){
    if(disposed)return;raf=requestAnimationFrame(tick);home.tick(now);
    if(!document.hidden&&swapCitizen?.id&&now-lastPresence>(interior?4500:1600)){lastPresence=now;if(interior)void presence.homePing(signal).catch(()=>{});else void syncPresence();}
    if(document.hidden||paused()){lastTime=0;resetMovement();ui.style.visibility='hidden';return;}ui.style.visibility='';
    if(interior){lastTime=0;return;}
    if(document.querySelector('dialog[open]'))resetMovement();
    const dt=lastTime?Math.min(.05,(now-lastTime)/1000):0;lastTime=now;

    let dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.x,dz=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+stick.z;
    cycleButton.hidden=!home.hasBicycle();cycling=cycling&&!cycleButton.hidden;
    if(bikeOwner!==(swapCitizen?.id||0)){bikeOwner=swapCitizen?.id||0;cycling=false;parked=null;
      try{const p=JSON.parse(localStorage.getItem('semesta:bicycle:'+bikeOwner));if(p?.layout===4&&Number.isFinite(p.x)&&Number.isFinite(p.z))parked=p;}catch{}
    }
    if(!cycleButton.hidden&&(!parked||(parked.entryAt||null)!==(home.lastEntryAt()||null)))parkAtHome(home.getDoor()||HOME_LAYOUT.entrance);
    const bikeDistance=parked?Math.hypot(position.x-parked.x,position.z-parked.z):Infinity;
    cycleButton.disabled=!player;
    const vehicle=economy.electric?'sepeda listrik':'sepeda';
    civic?.setCrop?.(economy.cropSize);battery.visible=economy.electric;
    const bikeLabel=(cycling?'Turun ':bikeDistance>=4?'Panggil & naik ':'Naik ')+vehicle;
    if(cycleButton.textContent!==bikeLabel)cycleButton.textContent=bikeLabel;
    cycleButton.title=bikeLabel+' (B)';
    cycleButton.setAttribute('aria-pressed',String(cycling));
    cycle.visible=!cycleButton.hidden&&(cycling||!!parked);
    const length=Math.hypot(dx,dz);if(length>1){dx/=length;dz/=length;}const moving=length>.08,gait=(keys.has('ShiftLeft')||keys.has('ShiftRight')||runTouch)?'Run':'Walk',speed=player?(cycling?(economy.electric?11:7):worldMovementSpeed(player,gait)):0;
    if(player){
      const heading=cameraHeading(),wx=dx*Math.cos(heading)+dz*Math.sin(heading),wz=-dx*Math.sin(heading)+dz*Math.cos(heading),previous={...position};
      if(moving){Object.assign(position,moveWorldPosition(position,{x:wx*speed*dt,z:wz*speed*dt},collisionResources()));const goal=Math.atan2(wx,wz),delta=Math.atan2(Math.sin(goal-player.figure.rotation.y),Math.cos(goal-player.figure.rotation.y));player.figure.rotation.y+=delta*Math.min(1,dt*13);}
      position.y=worldFloorHeight(position.x,position.z,collisionResources());
      const actual=dt?Math.hypot(position.x-previous.x,position.z-previous.z)/dt:0;
      riderPose?.restore();construction.resetActorPose();player.figure.position.set(position.x,position.y,position.z);
      animateAvatar(player,cycling?0:actual,dt,{gait});
      if(cycling){
        const heading=player.figure.rotation.y;
        cycle.position.set(position.x,position.y,position.z);cycle.rotation.y=heading;
        crankAngle=(crankAngle+actual*dt*1.22)%(2*Math.PI);crank.rotation.x=crankAngle;
        const seat=cycle.localToWorld(new THREE.Vector3(0,0,-.22));
        riderPose.apply('ride',seat,heading,crank.rotation.x);
      }else{
        if(parked){cycle.position.set(parked.x,worldFloorHeight(parked.x,parked.z,{city:cityId,surfaces:neighborhood.surfaces})+.015,parked.z);cycle.rotation.y=parked.yaw;}
        construction.applyActorPose(player);
      }
    }
    neighborhood.update(position.x,position.z,zoom>100);terrain.update(position.x,position.z);context.setDetailBounds(terrain.bounds);
    construction.tick(now);
    parcel.update(player,economy.cargo||market.carrying||home.opportunity()?.carrying);market.update();
    wildlife?.update(now,position);
    const homePriority=home.wantsInteraction();
    publicDoor=homePriority?null:doors.find(f=>Number(f.owner)!==Number(swapCitizen?.id||0)&&Math.hypot(position.x-f.door.x,position.z-f.door.z)<3);
    counterTab='';
    if(swapCitizen?.id&&!homePriority){
      for(const facility of counterDoors){
        const isMarket=facility.id==='pasar',tracking=isMarket?economy.trackingStall:economy.trackingWorkshop;
        const z=facility.z+facility.front*(facility.depth/2+1.5);
        if(Math.hypot(position.x-facility.x,position.z-z)<=(tracking?7:2.5)){
          counterTab=isMarket?'stall':'vehicles';break;
        }
      }
    }
    entranceButton.hidden=(!publicDoor&&!counterTab)||!chatPanel.hidden;
    if(counterTab){
      if(entranceButton.dataset.state!==counterTab){
        entranceButton.dataset.state=counterTab;entranceButton.disabled=false;
        entranceButton.textContent=counterTab==='stall'?'Buka lapak warga · E':'Lihat kendaraan · E';
        entranceButton.title=counterTab==='stall'?'Jual beli hasil kerja':'Loket sepeda listrik';
      }
    }else if(publicDoor){
      const service=cityService(publicDoor.id),clock=currentRepublicLight(now),unit=publicDoor.id==='hunian'?economy.entranceUnit():0,open=!!unit||serviceOpen(service,clock);
      entranceButton.disabled=!open;
      const doorState=publicDoor.id+'|'+open+'|'+clock.synced+'|'+unit;
      if(doorState!==entranceButton.dataset.state){
        entranceButton.dataset.state=doorState;
        entranceButton.textContent=unit?'Masuk JR-'+unit+' · E':open?'Masuk '+publicDoor.name+' · E':publicDoor.name+' · '+(clock.synced?'Tutup':'Menunggu jam kota');
        entranceButton.title=service?service.schedule:publicDoor.name;
        if(service&&!unit){const hours=document.createElement('small');hours.textContent=service.schedule;entranceButton.append(hours);}
      }
    }
    home.setActionVisible(chatPanel.hidden);construction.setActionVisible(!homePriority&&!publicDoor&&chatPanel.hidden);
    if(now-lastPopulation>700){lastPopulation=now;void populate();}
    nearby=null;let nearest=4.3;
    for(const peer of peers.values()){
      const beforeX=peer.actor.figure.position.x,beforeZ=peer.actor.figure.position.z,travel=Math.hypot(peer.target.x-beforeX,peer.target.z-beforeZ);
      if(travel>15){peer.actor.figure.position.x=peer.target.x;peer.actor.figure.position.z=peer.target.z;}
      else {const fraction=Math.min(1,dt*5);peer.actor.figure.position.x+=(peer.target.x-beforeX)*fraction;peer.actor.figure.position.z+=(peer.target.z-beforeZ)*fraction;}
      const moved=Math.hypot(peer.actor.figure.position.x-beforeX,peer.actor.figure.position.z-beforeZ);peer.actor.figure.position.y=worldFloorHeight(peer.actor.figure.position.x,peer.actor.figure.position.z,{surfaces:[...context.surfaces,...civicSurfaces,...neighborhood.surfaces,...construction.geometry.surfaces],city:cityId});
      if(moved>.001)peer.actor.figure.rotation.y=Math.atan2(peer.actor.figure.position.x-beforeX,peer.actor.figure.position.z-beforeZ);
      animateAvatar(peer.actor,dt?moved/dt:0,dt);
      const distance=Math.hypot(position.x-peer.actor.figure.position.x,position.z-peer.actor.figure.position.z);if(distance<nearest){nearest=distance;nearby={kind:'player',id:peer.target.id,name:peer.target.name,role:'Warga online',actor:peer.actor};}
    }
    for(const resident of residents.values()){
      let pace=0;
      if(!resident.stationary){
        const a=now*.00032+resident.index,px=resident.home.x+Math.sin(a)*2.6,pz=resident.home.z+Math.cos(a)*.6;
        resident.actor.figure.position.set(px,worldFloorHeight(px,pz,{city:cityId}),pz);resident.actor.figure.rotation.y=Math.atan2(Math.cos(a)*2.6,-Math.sin(a)*.6);pace=.32*Math.hypot(Math.cos(a)*2.6,Math.sin(a)*.6);
      }
      animateAvatar(resident.actor,pace,dt);const d=Math.hypot(position.x-resident.actor.figure.position.x,position.z-resident.actor.figure.position.z);if(d<nearest){nearest=d;nearby={...resident,kind:'npc'};}
    }
    talk.hidden=!!publicDoor||!nearby||homePriority||construction.wantsInteraction();talk.textContent=nearby?`Sapa ${nearby.name} · E`:'';
    cameraTarget.set(position.x,position.y+1.25,position.z);desiredCamera.set(position.x+Math.sin(yaw)*zoom*Math.cos(pitch),position.y+1.25+Math.sin(pitch)*zoom,position.z+Math.cos(yaw)*zoom*Math.cos(pitch));
    if(zoom>24){
      const blend=clamp(Math.log(zoom/24)/Math.log(18),0,1);
      const isCapital=cityId==='jakarta',b=cityBounds;
      const cityX=isCapital?(b.left+b.right)/2:destination.center.x,cityZ=isCapital?(b.back+b.front)/2:destination.center.z;
      cameraTarget.x+=(cityX-cameraTarget.x)*blend;cameraTarget.z+=(cityZ-cameraTarget.z)*blend;
      const orbit=pitch+(1.545-pitch)*blend,heading=yaw*(1-blend);
      const range=zoom;
      desiredCamera.set(cameraTarget.x+Math.sin(heading)*range*Math.cos(orbit),cameraTarget.y+range*Math.sin(orbit),cameraTarget.z+Math.cos(heading)*range*Math.cos(orbit));
      scene.fog.near=260+range*blend;scene.fog.far=Math.max(1500,range*4);
    }
    if(zoom<=24){scene.fog.near=260;scene.fog.far=1500;}
    overviewButton.textContent=zoom>100?'Kembali ke karakter':'Lihat seluruh kota';
    desiredCamera.y=Math.max(desiredCamera.y,terrainHeight(desiredCamera.x,desiredCamera.z,cityId)+.65);
    // Keep the orbit camera on the player's side of walls. Thin transparent
    // windows do not block it; landscape and solid geometry do.
    raycaster.set(cameraTarget,temp.copy(desiredCamera).sub(cameraTarget).normalize());raycaster.far=cameraTarget.distanceTo(desiredCamera);
    const obstruction=zoom<=24&&raycaster.intersectObjects(worldOccluders(),false).find(hit=>hit.distance>.25&&visible(hit.object)&&!(hit.object.material?.transparent&&hit.object.material.opacity<.6));
    if(obstruction)desiredCamera.copy(cameraTarget).addScaledVector(raycaster.ray.direction,Math.max(.7,obstruction.distance-.22));
    camera.position.copy(desiredCamera);camera.lookAt(cameraTarget);camera.updateMatrixWorld(true);updateWaypoint();
    const daylight=currentRepublicLight(now);civic?.setDaylight(daylight.day,position);hemisphere.intensity=daylight.ambient;sun.intensity=daylight.sun;sun.color.set(daylight.day>.5?'#fff1d7':'#a3c5ff');scene.background.copy(nightSky).lerp(daySky,daylight.day);scene.fog.color.copy(scene.background);hint.dataset.clock=daylight.synced?daylight.label+' WIB':'';
    sun.position.set(position.x+20,position.y+35,position.z+25);sun.target.position.set(position.x,position.y,position.z);sun.target.updateMatrixWorld();
    renderer.render(scene,camera);
    if(now-lastLabels>100){lastLabels=now;playerLabel.hidden=true;let shown=0;for(const person of [...peers.values(),...residents.values()].sort((a,b)=>a.actor.figure.position.distanceToSquared(camera.position)-b.actor.figure.position.distanceToSquared(camera.position))){if(shown>=4){person.label.hidden=true;continue;}labelAt(person.actor,person.label);if(!person.label.hidden)shown++;}}
    if(now-lastState>250){lastState=now;onState(state());}
  }
  function dispose(){
    if(disposed)return;disposed=true;playerVersion++;populationEpoch++;presenceEpoch++;cancelAnimationFrame(raf);if(publicDialog)closeBuilding();wildlife?.dispose();overviewButton.remove();cycleButton.remove();cycle.removeFromParent();pedals.dispose();saddleMesh.geometry.dispose();tire.dispose();rod.dispose();rubber.dispose();enamel.dispose();economy.dispose();battery.geometry.dispose();market.dispose();home?.dispose();parcel.dispose();construction.dispose();releaseCivic();storyHomes.dispose();neighborhood.dispose();abort.abort();observer.disconnect();if(swapCitizen?.id)void presence.leave().catch(()=>{});closeChat();clearPeers();disposeAvatar(player);for(const c of residents.values())disposeAvatar(c.actor);residents.clear();terrain.dispose();context.dispose();
    for(const set of Object.values(resources))for(const r of set)r.dispose();sun.shadow.map?.dispose();renderer.dispose();disposeHud();ui.remove();parent.style.position=oldPosition;canvas.style.touchAction=oldTouch;if(oldTabIndex===null)canvas.removeAttribute('tabindex');else canvas.setAttribute('tabindex',oldTabIndex);
  }
  if(external){if(external.aborted){dispose();return {dispose,setPhase:applyPhase,focusCitizen,teleport,getState:state};}listen(external,'abort',dispose,{once:true});}
  onState({...state(),loading:true});raf=requestAnimationFrame(tick);
  try{await Promise.all([replacePlayer(activeCitizen),preloadRepublicBuildingLogo().catch(error=>onError(error))]);if(!disposed)void populate();}catch(error){dispose();onError(error);throw error;}
  return {dispose,setPhase:applyPhase,focusCitizen,teleport,getState:state};
}
