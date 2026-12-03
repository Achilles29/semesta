import {waypointBearing} from './republic-bearings.js';
import {createCitizenActivityPose} from './citizen-activity-pose.js';
import {cityService,serviceOpen} from './city-services.js';
import {currentRepublicLight} from './republic-clock.js';
import {presets,normalizeAvatarConfig} from './avatar-v15-config.js';
import {loadAvatarProfile,createHumanModel,disposeAvatar,animateAvatar} from './avatar-runtime.js';
import * as THREE from 'three';
import {HOME_LAYOUT} from './citizen-home-layout.js';
import {createCitizenHomeGeometry, createCitizenRoomGeometry,createPublicRoomGeometry} from './citizen-home-geometry.js';

const distance = (a, b) => a && b ? Math.hypot(a.x-b.x, a.z-b.z) : Infinity;
const requestId = () => globalThis.crypto?.randomUUID?.() || `home-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const timeValue = value => typeof value === 'number' ? (value < 1e12 ? value*1000 : value) : (Date.parse(value) || 0);

/** Guidance is a proposal; only the server can award an item or open a room. */
export function citizenHomeOpportunity({snapshot, now = Date.now(), position} = {}) {
  const mission = snapshot?.mission;
  if (snapshot?.home?.inside) return null;
  const radius = Number(mission?.radius) || 3;
  if (mission?.status === 'carrying') {
    const remaining = Math.max(0, timeValue(mission.acceptedAt)+2000-now);
    const door=snapshot.home?.entrance;
    const target=door && distance(position,door)<=radius ? door : mission.deliveryPoint||HOME_LAYOUT.entrance;
    return {action:'enter_home',carrying:true,target,radius,remaining,
      title:'Antar paket ke Wisma', description:'Bawa paket perlengkapan ke pintu Wisma Warga. Hadiah pertamamu: tanaman untuk kamar.', destination:'Pintu Wisma Warga', label:'Masuk dan antar paket'};
  }
  if(snapshot?.home?.kind==='subsidy') {
    const door=snapshot.home.entrance;
    if(snapshot.home.doorUnlocked && door && distance(position,door)<=radius)
      return {action:'enter_home',target:door,radius,title:snapshot.home.address,description:'Ini rumahmu. Barang yang kamu taruh di Wisma tersimpan di sini.',destination:'Pintu rumahmu',label:'Masuk rumah'};
    if(mission?.status==='completed'||distance(position,mission?.deliveryPoint||HOME_LAYOUT.entrance)<=radius)
      return {action:'enter_home',target:mission?.deliveryPoint||HOME_LAYOUT.entrance,radius,title:'Rumah subsidimu siap',description:'Masuk rumah pribadi melalui layanan Wisma. Rumah memiliki kamar, ruang duduk, dapur kecil, dan teras.',destination:'Akses rumah · Wisma Warga',label:'Masuk rumah'};
    return {action:'accept_delivery',target:mission?.clerk||HOME_LAYOUT.clerk,radius,title:'Rumah siap · temui Bu Rani',description:'Rumah subsidi sudah milik akunmu. Masuk melalui pintu Wisma, atau bantu Bu Rani untuk mendapat tanaman hias.',destination:'Bu Rani · hadiah tanaman',label:'Terima tugas antar'};
  }
  if (snapshot?.home?.unlocked) return {action:'enter_home', target:mission?.deliveryPoint || HOME_LAYOUT.entrance, radius,
    title:'Kamarmu sudah siap', description:'Masuk ke kamar pribadimu. Tempatkan tanaman hadiah di rak sambutan.', destination:'Pintu Wisma Warga', label:'Masuk kamar'};
  return {action:'accept_delivery', target:mission?.clerk || HOME_LAYOUT.clerk, radius,
    title:'Temui Bu Rani', description:'Bu Rani punya satu paket untuk Wisma Warga. Bantu mengantar dan dapatkan tanaman pertamamu.', destination:'Bu Rani · layanan warga', label:'Terima tugas antar'};
}

/** Walkable cutaway, shared by the owner's home and public visitor rooms. */
export function createCitizenRoomView({canvas,container,onSlot,onError,kind='room',unit,facility,avatarConfig}={}){
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e7ddc7');
  const room=facility?createPublicRoomGeometry({scene,facility}):createCitizenRoomGeometry({scene,kind,unit});
  scene.add(new THREE.HemisphereLight('#fff5df','#779487',2.5));
  const sun=new THREE.DirectionalLight('#fff3d9',3);sun.position.set(5,9,7);scene.add(sun);
  const camera=new THREE.PerspectiveCamera(40,1,.1,100);
  const pos=new THREE.Vector3(0,0,facility?4.4:2.25),look=new THREE.Vector3(),pointer=new THREE.Vector2();
  const ground=new THREE.Plane(new THREE.Vector3(0,1,0),0),ray=new THREE.Raycaster();
  const abort=new AbortController(),options={signal:abort.signal},keys=new Set();
  const hasLivingRoom=kind==='subsidy'||kind==='apartment';
  const bounds=facility?[-6.6,6.6,-5.6,5.65]:[-3.18,hasLivingRoom?7.02:3.18,-2.65,hasLivingRoom?4.55:2.7];
  const obstacles=facility?room.obstacles:[[-3.25,-1.17,-2.4,.76],[1.14,3.2,-2.8,-.4],[1.91,3.36,.03,1.38],[-3.48,-1.75,1.2,2.45],[3.2,3.75,-3,-.49],[4.1,7.28,-3,-1.62],[4.32,7.05,.09,1.57],[4.84,6.56,-.92,.19]];
  function clear(x,z){return x>=bounds[0]&&x<=bounds[1]&&z>=bounds[2]&&z<=bounds[3]&&!obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);}
  let renderer,observer,actor,pose,raf=0,last=0,target=null,overview=false,activity=null,started=0,clerk=null;
  const service=cityService(facility?.id),serviceButton=container.closest('dialog')?.querySelector('[data-talk-clerk]'),answer=container.closest('dialog')?.querySelector('[data-clerk-answer]');
  const counter=room.root.getObjectByName('Kasir')||room.root.getObjectByName('Podium')||room.root.getObjectByName('Resepsionis')||room.root.getObjectByName('Meja');
  const clerkAt=new THREE.Vector3(counter?.position.x||0,0,(counter?.position.z??-2)-.95);
  const stations={
    rest:{at:new THREE.Vector3(-2.25,.98,-1.64),exit:[-1.02,-.65],yaw:0},
    read:{at:new THREE.Vector3(2.2,0,-1),exit:[1.02,-1],yaw:Math.PI},
    tea:hasLivingRoom?{at:new THREE.Vector3(4.92,0,-1.67),exit:[4,-1.3],yaw:Math.PI}:{at:new THREE.Vector3(2.98,0,-1.27),exit:[1.03,-1.4],yaw:Math.PI},
  };
  const kettle=room.root.getObjectByName('Kettle'),kettleOrigin=kettle?.position.clone();
  function changeActivity(name){
    pose?.restore();activity=stations[name]?name:null;target=null;overview=name==='overview';started=performance.now();canvas.dataset.activity=activity||'walk';
    if(activity){const [x,z]=stations[activity].exit;pos.set(x,0,z);}
    delete canvas.dataset.walkX;
    for(const [action,id] of Object.entries({rest:'BedsideGlow',tea:'TeaSteam',read:'OpenBook'})){const prop=room.root.getObjectByName(id);if(prop)prop.visible=activity===action;}
    if(kettle){kettle.rotation.z=0;kettle.position.copy(kettleOrigin);}
  }
  function talkToClerk(){
    if(!clerk||!serviceOpen(service,currentRepublicLight())||Math.hypot(pos.x-clerkAt.x,pos.z-clerkAt.z)>3.5)return;
    answer.textContent=service.name+' — '+service.reply;
  }
  serviceButton?.addEventListener('click',talkToClerk,options);
  function updateClerk(time,dt){
    if(!clerk)return;
    const open=serviceOpen(service,currentRepublicLight(time));
    clerk.figure.visible=open;
    if(open)animateAvatar(clerk,0,dt);
    const near=Math.hypot(pos.x-clerkAt.x,pos.z-clerkAt.z)<=3.5;
    serviceButton.hidden=!open||!near;
    if(!open)answer.textContent='Layanan sudah tutup. '+service.schedule+'. Pintu keluar tetap terbuka.';
    else if(!near||!answer.textContent||answer.textContent.startsWith('Layanan sudah tutup'))answer.textContent=service.name+' · '+service.role+' — dekati meja layanan.';
  }
  function resize(){
    const width=Math.max(1,container.clientWidth),height=Math.max(1,container.clientHeight);
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
  }
  function frame(time){
    raf=requestAnimationFrame(frame);const dt=Math.min(.05,(time-(last||time))/1000);last=time;
    let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    let z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
    if(x||z){if(activity)changeActivity(null);target=null;}
    if(target){x=target.x-pos.x;z=target.z-pos.z;if(Math.hypot(x,z)<.09){target=null;x=z=0;}}
    const len=Math.hypot(x,z),step=Math.min(dt*2.7,target?len:Infinity),beforeX=pos.x,beforeZ=pos.z;
    if(len){overview=false;x=x/len*step;z=z/len*step;if(clear(pos.x+x,pos.z))pos.x+=x;if(clear(pos.x,pos.z+z))pos.z+=z;}
    const moved=Math.hypot(pos.x-beforeX,pos.z-beforeZ);
    if(actor){pose.restore();actor.figure.position.copy(pos);if(moved)actor.figure.rotation.y=Math.atan2(pos.x-beforeX,pos.z-beforeZ);animateAvatar(actor,dt?moved/dt:0,dt,{gait:'Walk'});
      if(activity){
        const station=stations[activity],elapsed=(time-started)/1000;
        pose.apply(activity,station.at,station.yaw,elapsed*2);
        if(activity==='tea'&&kettle){const pour=(1-Math.cos(elapsed*2))*.5;kettle.position.y=kettleOrigin.y+.12*pour;kettle.position.z=kettleOrigin.z+.12*pour;kettle.rotation.z=-.48*pour;}
      }
    }
    updateClerk(time,dt);
    if(overview)look.set(hasLivingRoom?1.85:0,.5,0);else if(activity)look.set(stations[activity].at.x,.83,stations[activity].at.z);else look.set(pos.x,.85,pos.z);
    const scale=overview?Math.max(1,1/camera.aspect)*(facility?1.8:1.35):Math.max(1,.62/camera.aspect);
    if(activity==='read'||activity==='tea'){
      const side=activity==='read'?-1:1;
      camera.position.set(side*3.5*scale,3.6*scale,3.3*scale).add(look);
    }else camera.position.set(0,6.3*scale,6.8*scale).add(look);
    camera.lookAt(look);renderer.render(scene,camera);
    if(moved||!canvas.dataset.walkX){canvas.dataset.walkX=pos.x.toFixed(2);canvas.dataset.walkZ=pos.z.toFixed(2);}
  }
  try{
    renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
    const config=normalizeAvatarConfig(avatarConfig||{});
    loadAvatarProfile(config.profileId).then(()=>{
      if(abort.signal.aborted)return;actor=createHumanModel(THREE,{avatarConfig:config});scene.add(actor.figure);pose=createCitizenActivityPose(actor);canvas.dataset.avatarReady='true';
    }).catch(()=>{if(!abort.signal.aborted)onError?.('Karakter belum dapat dimuat. Buka kembali ruang ini untuk mencoba lagi.');});
    if(service&&serviceButton){
      const attendant=presets.find(p=>p.id===service.preset)||presets[0];
      const config=normalizeAvatarConfig(attendant.config);
      loadAvatarProfile(config.profileId).then(()=>{
        if(abort.signal.aborted)return;
        clerk=createHumanModel(THREE,{avatarConfig:config});clerk.figure.name=service.name;clerk.figure.position.copy(clerkAt);scene.add(clerk.figure);
        serviceButton.textContent='Bicara dengan '+service.name+' · E';canvas.dataset.attendant=service.name;
      }).catch(()=>{if(!abort.signal.aborted)answer.textContent='Petugas belum dapat dimuat. '+service.schedule;});
    }
    window.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&serviceButton&&!serviceButton.hidden){talkToClerk();e.preventDefault();}if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}},options);
    window.addEventListener('keyup',e=>keys.delete(e.code),options);
    window.addEventListener('blur',()=>keys.clear(),options);
    canvas.addEventListener('pointerdown',e=>{
      const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
      ray.setFromCamera(pointer,camera);
      if(clerk?.figure.visible&&ray.intersectObject(clerk.figure,true).length){talkToClerk();return;}
      if(room.slot && ray.intersectObject(room.slot,true).length){onSlot?.();return;}
      const hit=ray.ray.intersectPlane(ground,new THREE.Vector3());if(hit&&clear(hit.x,hit.z)){if(activity)changeActivity(null);target=hit;}
    },options);
    resize();observer=new ResizeObserver(resize);observer.observe(container);raf=requestAnimationFrame(frame);
  }catch{onError?.('Tampilan 3D belum dapat dimuat. Tombol keluar tetap tersedia.');}
  return {activity:changeActivity,applyState:room.applyState,dispose(){abort.abort();cancelAnimationFrame(raf);observer?.disconnect();disposeAvatar(clerk);disposeAvatar(actor);room.dispose();renderer?.dispose();renderer?.forceContextLoss();delete canvas.dataset.avatarReady;}};
}

export function mountCitizenHome({scene, ui, canvas, getPosition, getCitizen, beforeAction = async()=>{}, apiUrl, events, onInteriorChange = ()=>{},
  getAvatarConfig = ()=>getCitizen?.()?.avatar_config, getYaw = ()=>0, getCameraYaw=getYaw, fetchImpl = globalThis.fetch, now = Date.now, createInteriorView = createCitizenRoomView} = {}) {
  const geometry = createCitizenHomeGeometry({scene}), abort = new AbortController(), signal = abort.signal, external = events?.signal || events;
  let identity = Number(getCitizen?.()?.id) || 0, epoch = 0, disposed = false, snapshot = null, csrfToken = '', readAbort = null, writeAbort = null;
  let loading = false, busy = false, error = '', notice = '', inside = false, roomView = null, actionVisible = true, lastRender = -Infinity, clockOffset = 0;
  let sequence = 0, appliedSequence = 0, previousFocus = null;
  const pendingCommands = new Map();
  const host = document.createElement('section'); host.className = 'citizen-home'; host.setAttribute('aria-label','Tugas warga dan kamar'); ui.append(host);
  if (!document.querySelector('link[data-citizen-home-style]')) {
    const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./citizen-home.css',import.meta.url).href;link.dataset.citizenHomeStyle='';document.head.append(link);
  }
  host.innerHTML = '<details class="ch-panel"><summary><span class="ch-eyebrow">WARGA BARU</span><strong data-home-title>Temui Bu Rani</strong><span class="ch-distance"><b data-home-arrow aria-hidden="true">↑</b><span data-home-distance></span></span></summary><div class="ch-panel-body"><p data-home-description></p><p class="ch-bag" data-home-bag></p><p class="ch-notice" data-home-notice role="status" aria-live="polite"></p><button type="button" data-home-sync hidden>Coba sinkronkan lagi</button><button class="ch-collapse" type="button" data-home-collapse>Tutup petunjuk</button></div></details><button type="button" class="ch-action" data-home-action hidden></button><section class="ch-room" role="dialog" aria-modal="true" aria-labelledby="citizenHomeRoomTitle" tabindex="-1" hidden><header><div><span class="ch-eyebrow">RUANG PRIBADI</span><h2 id="citizenHomeRoomTitle" data-home-address>Kamarmu</h2></div><button type="button" class="ch-exit" data-home-exit>Keluar kamar <span aria-hidden="true">×</span></button></header><div class="ch-room-stage"><canvas data-home-canvas aria-label="Kamar dengan tempat tidur, meja, jendela dan rak tanaman"></canvas><small class="ch-walk-help">WASD / panah · Ketuk lantai untuk berjalan</small><p data-home-render-error hidden></p></div><div class="ch-activities"><button type="button" data-room-activity="rest">Istirahat</button><button type="button" data-room-activity="tea">Seduh teh</button><button type="button" data-room-activity="read">Baca buku</button><button type="button" data-room-activity="overview">Lihat seluruh rumah</button></div><footer><div><p data-home-narrator hidden></p><button type="button" data-dismiss-narrator hidden>Tutup pesan</button><strong data-home-shelf-title>Rak sambutan</strong><p data-home-shelf-description></p><p class="ch-notice" data-home-room-notice role="status" aria-live="polite"></p></div><button class="ch-slot-action" type="button" data-home-slot></button><button class="ch-room-sync" type="button" data-home-room-sync hidden>Coba sinkronkan lagi</button></footer></section>';
  const $ = selector => host.querySelector(selector), panel = $('.ch-panel'), actionButton = $('[data-home-action]'), modal = $('.ch-room');
  const opportunity = () => citizenHomeOpportunity({snapshot, now:now()+clockOffset,position:getPosition?.()});
  const isInside = () => inside;

  const seen=new Set();
  function messageSeen(id){
    const key='semesta:narator:'+identity+':'+id;
    try{return seen.has(key)||window.localStorage.getItem(key)==='1';}catch{return seen.has(key);}
  }
  function markSeen(id){
    const key='semesta:narator:'+identity+':'+id;seen.add(key);try{window.localStorage.setItem(key,'1');}catch{}
  }
  function announce(id){if(messageSeen(id))return false;markSeen(id);panel.open=true;return true;}
  function transitionInterior(next, exitHome) {
    if (inside === next) return;
    inside = next; modal.hidden = !next; ui.classList.toggle('citizen-home-interior', next);
    if (next) {
      previousFocus = document.activeElement; panel.open = false;
      onInteriorChange(true,snapshot.home);
      roomView = createInteriorView({avatarConfig:getAvatarConfig(),kind:snapshot?.home?.kind,canvas:$('[data-home-canvas]'),container:$('.ch-room-stage'),onSlot:()=>void perform(snapshot?.mission?.status==='carrying'?'deliver':snapshot?.home?.decorationPlaced?'remove_decoration':'place_decoration'),
        onError:message=>{const fallback=$('[data-home-render-error]');fallback.hidden=false;fallback.textContent=message;}});
      $('[data-home-exit]').focus({preventScroll:true});
    } else {
      roomView?.dispose(); roomView=null; onInteriorChange(false,exitHome);
      if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus({preventScroll:true});
      else canvas?.focus?.({preventScroll:true});
      previousFocus=null;
    }
  }
  function validSnapshot(data) {
    return Number(data?.playerId) === identity && Number.isInteger(data?.version) && data.version >= 0 &&
      ['not_started','carrying','completed'].includes(data?.mission?.status) && typeof data?.home?.id === 'string' &&
      typeof data.home.unlocked === 'boolean' && typeof data.home.inside === 'boolean' && typeof data.home.decorationPlaced === 'boolean' &&
      [0,1].includes(data?.inventory?.welcomePlant) && typeof data.csrfToken === 'string' && !!data.csrfToken;
  }
  function applySnapshot(data, order) {
    if (!validSnapshot(data)) throw new Error('Data kamar belum lengkap. Coba sinkronkan lagi.');
    if (order < appliedSequence || snapshot && data.version < snapshot.version) return false;
    appliedSequence=order; snapshot=structuredClone(data);csrfToken=data.csrfToken;
    if(data.serverTime){const timestamp=timeValue(data.serverTime);if(timestamp)clockOffset=timestamp-now();}
    // A refresh may prove a write committed even when its response was lost.
    // Retire those IDs before a later enter/place cycle starts a NEW action.
    const exitHome=pendingCommands.has('leave_home') && !data.home.inside && data.home.plot && data.home.entrance ? data.home : null;
    for(const [action] of pendingCommands){
      const confirmed=action==='accept_delivery'&&data.mission.status!=='not_started'||action==='deliver'&&data.mission.status==='completed'||action==='enter_home'&&data.home.inside||action==='leave_home'&&!data.home.inside||action==='place_decoration'&&data.home.decorationPlaced||action==='remove_decoration'&&!data.home.decorationPlaced;
      if(confirmed)pendingCommands.delete(action);
    }
    transitionInterior(data.home.inside,exitHome);roomView?.applyState(data.home);render();return true;
  }
  async function readResponse(response) {
    const data=await response.json().catch(()=>({}));
    if(!response.ok){const problem=new Error(data.error || `Aksi belum berhasil (${response.status}).`);problem.status=response.status;throw problem;}
    return data;
  }
  async function refresh() {
    if(disposed || !identity || busy)return false;
    const token=epoch, order=++sequence;readAbort?.abort();const requestAbort=new AbortController();readAbort=requestAbort;loading=true;error='';render();
    try {
      const url=new URL(apiUrl,document.baseURI);url.searchParams.set('resource','citizen_home');
      const data=await readResponse(await fetchImpl(url.href,{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},signal:requestAbort.signal}));
      if(disposed || epoch!==token || readAbort!==requestAbort)return false;return applySnapshot(data,order);
    } catch(problem) {if(!disposed && epoch===token && readAbort===requestAbort && problem.name!=='AbortError')error=problem.message;return false;}
    finally {if(!disposed && epoch===token && readAbort===requestAbort){loading=false;render();}}
  }
  function resetIdentity() {
    const next=Number(getCitizen?.()?.id)||0;if(next===identity)return;
    identity=next;epoch++;readAbort?.abort();writeAbort?.abort();snapshot=null;csrfToken='';loading=busy=false;error=notice='';pendingCommands.clear();clockOffset=0;appliedSequence=0;
    transitionInterior(false);render();if(next)void refresh();
  }
  function canDo(action) {
    if(inside)return action==='read_welcome_v1'||action==='deliver' && snapshot.mission.status==='carrying' || action==='leave_home' || action==='place_decoration' && !snapshot.home.decorationPlaced && snapshot.inventory.welcomePlant>0 || action==='remove_decoration' && snapshot.home.decorationPlaced;
    const work=opportunity();return action===work?.action && distance(getPosition?.(),work.target)<=work.radius && !work.remaining;
  }
  async function perform(action=opportunity()?.action) {
    resetIdentity();if(disposed || busy || loading || !action)return false;
    if(!identity){document.getElementById('profileButton')?.click();return true;}
    if(!snapshot || !csrfToken){void refresh();return true;}
    if(!canDo(action))return false;
    const token=epoch, order=++sequence, outdoor=!inside;
    let command=pendingCommands.get(action);
    if(!command){command={action,requestId:action==='read_welcome_v1'?'home_welcome_read_v1':requestId()};if(action==='place_decoration'||action==='remove_decoration')command.slotId=HOME_LAYOUT.slotId;pendingCommands.set(action,command);}
    busy=true;error=notice='';render();
    try {
      if(outdoor){await beforeAction();if(disposed||epoch!==token)return false;if(!canDo(action))throw new Error('Kembali ke titik tujuan untuk melanjutkan.');}
      readAbort?.abort();writeAbort=new AbortController();
      const data=await readResponse(await fetchImpl(apiUrl,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({resource:'citizen_home',...command,csrfToken}),signal:writeAbort.signal}));
      if(disposed||epoch!==token)return false;
      applySnapshot(data,order);pendingCommands.delete(action);
      if(action==='read_welcome_v1')markSeen('welcome-'+snapshot.home.id);
      notice={accept_delivery:'Paket diterima. Ikuti arah ke Wisma Warga.',deliver:'Paket sampai! Tanaman hadiah dan kamar sudah siap.',enter_home:'Selamat datang di kamar pribadimu.',leave_home:'Kamar tersimpan. Sampai jumpa lagi!',place_decoration:'Tanaman sudah menghiasi rak sambutan.',remove_decoration:'Tanaman kembali ke inventaris.'}[action]||'';
      if(action==='leave_home' && data.firstReturn!==false && !data.replayed && snapshot.home.plot && announce('returned-'+snapshot.home.id)){notice='Narator — “Inilah rumahmu di '+snapshot.home.address+'. Barang yang tadi kamu simpan bisa kamu temukan lagi di dalam.”';}
      return true;
    } catch(problem) {
      if(!disposed&&epoch===token&&problem.name!=='AbortError'){error=problem.message;if(problem.status&&problem.status<500)pendingCommands.delete(action);}
      return false;
    } finally {if(!disposed&&epoch===token){busy=false;render();}}
  }
  function render() {
    if(disposed)return;
    const work=opportunity(), position=getPosition?.(), distanceToTarget=distance(position,work?.target), near=!!work&&distanceToTarget<=work.radius;
    panel.hidden=inside;
    if(work){
      const far=distance(position,HOME_LAYOUT.clerk)>180 && !near;
      $('[data-home-title]').textContent=loading&&!snapshot?'Menyiapkan tugas…':work.title;
      $('[data-home-description]').textContent=far?'Kegiatan ini ada di Jakartawa. Kembali melalui peta, lalu datangi Bu Rani atau Wisma Warga.':work.description;
      $('[data-home-distance]').textContent=`${far?'Jakartawa':work.destination} · ${Number.isFinite(distanceToTarget)?Math.ceil(distanceToTarget):'—'} m${near?' · dekat':''}`;
      const angle=position?waypointBearing(position,work.target,getCameraYaw()):0;$('[data-home-arrow]').style.transform=`rotate(${angle}rad)`;
    }
    $('[data-home-bag]').textContent=!identity?'Masuk sebagai warga untuk mulai.':snapshot?.mission.status==='carrying'?'Bawaan: paket perlengkapan Wisma':snapshot?.inventory.welcomePlant?'Inventaris: 1 tanaman sambutan':snapshot?.home.decorationPlaced?'Tanaman tersimpan di rak kamarmu.':'Hadiah tugas: tanaman sambutan';
    $('[data-home-notice]').textContent=error||notice;$('[data-home-notice]').classList.toggle('is-error',!!error);
    $('[data-home-sync]').hidden=!error||!identity;$('[data-home-sync]').disabled=busy||loading;
    actionButton.hidden=inside||!actionVisible||!near;
    actionButton.disabled=busy||loading||!!work?.remaining;
    actionButton.textContent=!identity?'Masuk untuk mulai':loading?'Menyinkronkan…':busy?'Menyimpan aksi…':work?.remaining?`Bawa paket ke pintu · ${Math.ceil(work.remaining/1000)} dtk`:`${work?.label || 'Lanjutkan'} · E`;
    if(inside&&snapshot){
      const narrator=$('[data-home-narrator]');
      narrator.hidden=!snapshot.home.plot||snapshot.home.welcomeRead||messageSeen('welcome-'+snapshot.home.id);
      $('[data-dismiss-narrator]').hidden=narrator.hidden; $('[data-dismiss-narrator]').disabled=busy||loading;
      if(!narrator.hidden)narrator.textContent='Rumah pribadi di '+snapshot.home.address+'.';
      $('[data-home-address]').textContent=snapshot.home.kind==='subsidy'?`Rumah ${getCitizen?.()?.display_name||'warga'} · ${snapshot.home.address}`:snapshot.home.address||'Kamarmu di Wisma Warga';
      $('[data-home-exit]').textContent=snapshot.home.kind==='subsidy'?(snapshot.home.plot?'Keluar ke rumah saya ↗':'Keluar rumah ×'):'Keluar kamar ×';
      $('[data-home-canvas]').setAttribute('aria-label',snapshot.home.kind==='subsidy'?'Rumah subsidi dengan kamar, ruang duduk, dapur kecil, teras dan rak tanaman':'Kamar dengan tempat tidur, meja dan rak tanaman');
      $('[data-home-shelf-title]').textContent=snapshot.home.decorationPlaced?'Rak sambutan · tanaman terpasang':'Rak sambutan · kosong';
      $('[data-home-shelf-description]').textContent=snapshot.home.decorationPlaced?'Hadiah tugas pertamamu. Bisa diambil kembali kapan saja.':snapshot.inventory.welcomePlant?'Tanaman hadiah ada di inventaris. Klik rak atau tombol untuk menaruhnya.':'Tempat tidur dan meja siap dipakai. Dekorasi tugas akan tampil di rak ini.';
      $('[data-home-slot]').textContent=busy?'Menyimpan…':snapshot.mission.status==='carrying'?'Serahkan paket':snapshot.home.decorationPlaced?'Ambil tanaman':'Taruh tanaman';
      $('[data-home-slot]').disabled=busy||loading||snapshot.mission.status!=='carrying'&&!snapshot.home.decorationPlaced&&!snapshot.inventory.welcomePlant;
      $('[data-home-exit]').disabled=busy||loading;
      $('[data-home-room-notice]').textContent=error||notice;$('[data-home-room-notice]').classList.toggle('is-error',!!error);
      $('[data-home-room-sync]').hidden=!error;$('[data-home-room-sync]').disabled=busy||loading;
    }
    // Errors remain visible even when the explanatory panel was collapsed.
    if(error&&!inside)announce('error-'+error);
  }
  function wantsInteraction(){const work=opportunity();return !disposed&&!inside&&!!work&&distance(getPosition?.(),work.target)<=work.radius;}
  function consumeInteraction(){if(!wantsInteraction())return false;void perform();return true;}
  function setActionVisible(value){const next=!!value;if(next!==actionVisible){actionVisible=next;render();}}
  function tick(time=now()){if(disposed)return;resetIdentity();if(!inside&&time-lastRender>=150){lastRender=time;render();}}
  function dispose(){if(disposed)return;disposed=true;epoch++;readAbort?.abort();writeAbort?.abort();abort.abort();transitionInterior(false);geometry.dispose();host.remove();pendingCommands.clear();}
  for(const button of host.querySelectorAll('[data-room-activity]')){
    button.addEventListener('click',()=>{
      const name=button.dataset.roomActivity;
      roomView?.activity?.(name);
      notice={rest:'Kamu beristirahat di tempat tidur.',tea:'Teh hangat siap di dapur.',read:'Kamu membuka buku di meja.',overview:''}[name];render();
    },{signal});
  }
  $('[data-dismiss-narrator]').addEventListener('click',()=>{void perform('read_welcome_v1');},{signal});
  actionButton.addEventListener('click',()=>void perform(),{signal});
  $('[data-home-slot]').addEventListener('click',()=>void perform(snapshot?.mission?.status==='carrying'?'deliver':snapshot?.home?.decorationPlaced?'remove_decoration':'place_decoration'),{signal});
  $('[data-home-exit]').addEventListener('click',()=>void perform('leave_home'),{signal});
  $('[data-home-sync]').addEventListener('click',()=>void refresh(),{signal});
  $('[data-home-room-sync]').addEventListener('click',()=>void refresh(),{signal});
  $('[data-home-collapse]').addEventListener('click',()=>{panel.open=false;panel.querySelector('summary').focus();},{signal});
  modal.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();void perform('leave_home');}
    if(event.key==='Tab'){
      const focusable=[...modal.querySelectorAll('button:not([disabled])')].filter(element=>!element.hidden),first=focusable[0],last=focusable.at(-1);
      if(!first){event.preventDefault();modal.focus();return;}
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===modal)){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  },{signal});
  window.addEventListener('semesta:citizen-change',()=>queueMicrotask(resetIdentity),{signal});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)void refresh();},{signal});
  const api={tick,refresh,consumeInteraction,wantsInteraction,setActionVisible,opportunity,isInside,getDoor:()=>snapshot?.home?.entrance,lastEntryAt:()=>snapshot?.home?.lastEntryAt,hasBicycle:()=>Boolean(snapshot?.starter?.bicycle),dispose,geometry};
  if(external){if(external.aborted){dispose();return api;}external.addEventListener('abort',dispose,{once:true,signal});}
  render();if(identity)void refresh();return api;
}
