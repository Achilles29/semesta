import {mountPlacementEditor} from './admin-placement-editor.js';
import {estateStreets,placed} from './housing-streets.js';
import {CAPITAL_LAYOUT, WORLD_DESTINATIONS, WORLD_LANDMASSES, getRegionalLayout} from './republic-world-layout.js';
import {atlasSvg, regionalPlanSvg, sitePlanSvg, projectWorldPoint} from './republic-map.js';
import {CIVIC_FACILITIES, housingPark, DEVELOPMENT_ROADS} from './jakartawa-layout.js';
import {publicStoryHomes, PUBLIC_STORY_ROADS, PUBLIC_SITEPLAN_BOUNDS} from './citizen-story-homes.js';
import {REPUBLIC_RIVER, REPUBLIC_LAKE, PUBLIC_PARKS} from './republic-nature-layout.js';
import {signatureHome} from './signature-homes.js';

const initialBox={atlas:[0,0,1200,700],region:[0,0,1000,1000],site:[-370,-150,700,600]};
const kindName={urban:'Kota',village:'Desa',countryside:'Pedesaan',forest:'Hutan',mountains:'Pegunungan'};

export function mountAdminCityPlanner(host,{apiUrl}){
  host.innerHTML=`<div class="planner-summary"><div><span class="eyebrow">ATLAS REPUBLIK · SUMBER GAME</span><h3>Semua wilayah dalam satu peta</h3><p>5 tujuan kota · 25 kawasan · ${WORLD_LANDMASSES.length} daratan. Pilih kota, lalu kawasan untuk melihat denah dan statusnya.</p></div><span class="planner-summary-count">05 <small>KOTA</small></span></div>
    <nav class="planner-path" aria-label="Tingkat peta"><button type="button" data-scope="atlas">Republik</button><button type="button" data-scope="region">Wilayah kota</button><button type="button" data-scope="site">Denah kota</button></nav>
    <div class="planner-tools"><button type="button" data-open-3d>Atur bangunan 3D</button><button type="button" data-open-site="jakarta">Denah Jakartawa 2D</button><label>Filter wilayah<select data-city-filter><option value="">Semua wilayah</option>${Object.values(WORLD_DESTINATIONS).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></label><label data-site-control hidden>Cari warga / fasilitas<input data-find type="search" placeholder="Livia, polisi, sekolah…"></label><button type="button" data-zoom=".8" aria-label="Perbesar peta">+</button><button type="button" data-zoom="1.25" aria-label="Perkecil peta">−</button><button type="button" data-reset>Lihat semua</button><button type="button" data-refresh-world>Perbarui kondisi</button></div>
    <p data-status role="status">Memuat fase dunia dari server…</p><div class="planner-body"><div class="planner-stage"><div class="planner-map" data-map></div><section data-city-3d hidden><p data-3d-help role="status"></p><div data-viewport></div><label>Pilih dan fokuskan aset<select data-focus-asset></select></label></section></div><aside><span class="eyebrow" data-eyebrow>ATLAS REPUBLIK</span><h3 data-title>Seluruh wilayah</h3><p data-detail>Pilih salah satu kota pada peta atau daftar.</p><form class="planner-placement" data-placement hidden></form><div data-area-list></div><button type="button" data-admin-view="shared-world">Kelola fase & proyek resmi</button><button type="button" data-admin-view="ideas">Buka inbox usulan warga</button></aside></div>`;
  const NS='http://www.w3.org/2000/svg',map=host.querySelector('[data-map]'),status=host.querySelector('[data-status]'),abort=new AbortController();
  let scope='atlas',city='jakarta',phase=null,facilities=[],worldVerified=false,worldVersion=-1,refreshing=false,box=[...initialBox.atlas],drag=null;
  let placements={},starterPlots=[],items3D=[],city3D=null,mode3D=false,loadId=0;
  const panel=host.querySelector('[data-city-3d]'),focusSelect=panel.querySelector('select'),help=panel.querySelector('p');
  function leave3D(){
    loadId++;mode3D=false;city3D?.dispose();city3D=null;panel.hidden=true;map.hidden=false;
    panel.querySelector('[data-viewport]').replaceChildren();
  }
  function select3D(item){
    if(!worldVerified)return;
    editor.select(item,worldVersion);focusSelect.value=item.id;
    detail('JAKARTAWA · EDITOR 3D',item.name,item.detail||'Geser bangunan untuk mencoba posisi baru.');
  }
  function sync3D(){
    if(!mode3D||!worldVerified)return;
    city3D?.setAssets(items3D);
    const search=host.querySelector('[data-find]').value.trim().toLowerCase();
    focusSelect.replaceChildren(new Option('Pilih aset…',''),...items3D.filter(i=>i.editable&&i.name.toLowerCase().includes(search)).map(i=>new Option(i.name,i.id)));
    focusSelect.value=editor.id||'';
  }
  focusSelect.onchange=()=>{const item=items3D.find(i=>i.id===focusSelect.value);if(item){select3D(item);city3D?.focus(item.id);}};
  async function open3D(){
    setScope('site','jakarta');mode3D=true;panel.hidden=false;map.hidden=true;
    const token=++loadId;help.textContent='Memuat editor 3D…';
    try{
      const {mountCity3D}=await import('./admin-city-3d.js');
      if(token!==loadId)return;
      const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','Editor posisi bangunan Jakartawa');
      panel.querySelector('[data-viewport]').append(canvas);
      city3D=mountCity3D(canvas,editor,select3D);sync3D();
      help.textContent='Tarik bangunan untuk memindahkannya. Geser lahan kosong untuk memutar kamera. Cubit atau gulir untuk zoom.';
    }catch(error){if(token===loadId){leave3D();status.textContent='Editor 3D gagal dibuka. Denah 2D siap digunakan. '+error.message;}}
  }
  const editor=mountPlacementEditor(host.querySelector('[data-placement]'),map,{apiUrl,signal:abort.signal,onPreview:value=>{if(city3D){focusSelect.value=value?.id||'';city3D.preview(value);}},onSaved:async(saved)=>{
    placements=saved.placements||{};worldVersion=saved.world.version;await refreshWorld();if(scope==='site'){drawSite();view();}
    status.textContent='Posisi aset tersimpan di dunia jelajah · v'+worldVersion;
  }});
  const node=(tag,attrs,parent)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));parent.append(n);return n;};
  const detail=(label,name,description)=>{host.querySelector('[data-eyebrow]').textContent=label;host.querySelector('[data-title]').textContent=name;host.querySelector('[data-detail]').textContent=description;};
  const svg=()=>map.querySelector('svg');
  const view=()=>svg()?.setAttribute('viewBox',box.join(' '));
  const baseBox=()=>{
    if(scope!=='site')return initialBox[scope];
    if(city!=='jakarta')return [0,0,1000,1000];
    const points=[...starterPlots,...Object.values(placements)],xs=points.map(p=>p.x),zs=points.map(p=>p.z);
    const left=Math.min(PUBLIC_SITEPLAN_BOUNDS.minX,...xs)-18,top=Math.min(PUBLIC_SITEPLAN_BOUNDS.minZ,...zs)-18;
    return [left,top,Math.max(PUBLIC_SITEPLAN_BOUNDS.maxX,...xs)+18-left,Math.max(PUBLIC_SITEPLAN_BOUNDS.maxZ,...zs)+18-top];
  };
  const reset=()=>{box=[...baseBox()];view();};
  const zoom=f=>{const width=Math.max(baseBox()[2]/7,Math.min(baseBox()[2]*2,box[2]*f)),scale=width/box[2];box=[box[0]+box[2]*(1-scale)/2,box[1]+box[3]*(1-scale)/2,width,box[3]*scale];view();};
  const activate=(element,fn)=>{element.addEventListener('click',fn);element.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}});};
  const pin=(parent,x,y,index,name,onSelect)=>{const g=node('g',{class:'planner-pin',role:'button',tabindex:0,'aria-label':name,transform:`translate(${x} ${y})`},parent);node('circle',{r:25,cx:0,cy:0},g);const t=node('text',{'text-anchor':'middle',y:8},g);t.textContent=index;const title=node('title',{},g);title.textContent=name;activate(g,onSelect);};
  const addButton=(parent,text,dataset)=>{const b=document.createElement('button');b.type='button';b.textContent=text;for(const [key,value] of Object.entries(dataset))b.dataset[key]=value;parent.append(b);return b;};

  function drawAtlas(){
    map.innerHTML=atlasSvg();const image=svg();image.setAttribute('aria-label','Atlas Republik Wkwkwk: lima kota pada tiga daratan');
    for(const [index,destination] of Object.values(WORLD_DESTINATIONS).entries()){
      const x=destination.map.x*12,y=destination.map.y*7;
      pin(image,x,y,index+1,destination.name,()=>setScope('region',destination.id));
      const label=node('text',{class:'planner-pin-label',x,y:y-38,'text-anchor':'middle'},image);label.textContent=destination.name;label.addEventListener('click',()=>setScope('region',destination.id));
    }
    const list=host.querySelector('[data-area-list]');list.innerHTML='<p class="planner-list-heading">SEMUA TUJUAN & KAWASAN</p>';
    for(const destination of Object.values(WORLD_DESTINATIONS)){
      const group=document.createElement('details');group.className='planner-area-group';group.open=destination.id===city;
      const summary=document.createElement('summary');summary.textContent=`${destination.name} · ${destination.status==='capital'?'Ibu kota':'Lahan kota'}`;group.append(summary);
      addButton(group,'Lihat peta wilayah →',{openCity:destination.id});
      for(const district of getRegionalLayout(destination.id).districts)addButton(group,`${kindName[district.kind]||'Kawasan'} · ${district.name}`,{openDistrict:district.id,city:destination.id});
      list.append(group);
    }
    detail('ATLAS REPUBLIK','Seluruh wilayah','Peta ini memuat lima tujuan kota pada daratan utama dan dua pulau. Buka kota untuk melihat lima kawasannya. Area yang belum dibangun tetap merupakan wilayah jelajah.');
  }
  function drawRegion(selected){
    const destination=WORLD_DESTINATIONS[city],data=getRegionalLayout(city);map.innerHTML=regionalPlanSvg(city);const image=svg();
    data.districts.forEach((district,index)=>{const p=projectWorldPoint(district.rect.x,district.rect.z,data.bounds);pin(image,p.x*10,p.y*10,index+1,district.name,()=>selectDistrict(district.id));});
    const list=host.querySelector('[data-area-list]');list.innerHTML='<p class="planner-list-heading">KAWASAN DI WILAYAH INI</p>';
    data.districts.forEach((district,index)=>addButton(list,`${index+1}. ${district.name} · ${kindName[district.kind]||'Kawasan'}`,{openDistrict:district.id,city}));
    addButton(list,city==='jakarta'?'Buka denah rinci Jakartawa →':'Lihat lahan kota yang belum dibangun →',{openSite:city});
    detail(destination.status==='capital'?'IBU KOTA · WILAYAH JELAJAH':'KOTA RENCANA · WILAYAH JELAJAH',destination.name,city==='jakarta'?'Lima kawasan dapat dijelajahi. Denah rinci ibu kota menampilkan rumah, fondasi dan fasilitas sesuai statusnya.':'Lima kawasan alam tersedia pada peta jelajah. Lahan kota ini belum memiliki bangunan atau permukiman resmi.');
    if(selected)selectDistrict(selected);
  }
  function selectDistrict(id){
    const districts=getRegionalLayout(city).districts,district=districts.find(d=>d.id===id);if(!district)return;
    map.querySelectorAll('.planner-pin').forEach((g,index)=>g.classList.toggle('selected',districts[index].id===id));
    host.querySelectorAll('[data-area-list] [data-open-district]').forEach(b=>b.classList.toggle('selected',b.dataset.openDistrict===id));
    detail(`${kindName[district.kind]||'Kawasan'} · ${WORLD_DESTINATIONS[city].name}`,district.name,district.description||'Wilayah terbuka untuk dijelajahi.');
  }
  function drawJakartawa(){
    const image=svg();image.replaceChildren();node('rect',{x:-1000,y:-1000,width:2000,height:2000,fill:'#dbe5c7'},image);
    node('polyline',{points:REPUBLIC_RIVER.points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#23879c','stroke-width':REPUBLIC_RIVER.width},image);const l=REPUBLIC_LAKE;node('ellipse',{cx:l.x,cy:l.z,rx:l.rx,ry:l.rz,fill:'#23879c'},image);
    for(const p of PUBLIC_PARKS)node('circle',{cx:p.x,cy:p.z,r:p.radius,fill:'#8fb66c'},image);
    const built=new Set(facilities.filter(f=>f.city==='jakarta'&&f.status==='built').map(f=>f.id));
    for(const r of [...CAPITAL_LAYOUT.roads,...PUBLIC_STORY_ROADS,...estateStreets(starterPlots),...(built.size?DEVELOPMENT_ROADS:[])])node('line',{x1:r.from[0],y1:r.from[1],x2:r.to[0],y2:r.to[1],stroke:'#b4a27f','stroke-width':r.width},image);
    const items=[...(built.has('taman')?[{...housingPark(placements),editable:true,status:'built',detail:'Fasum bermain dan beristirahat di Griya Republik.'}]:[]),...starterPlots.map(p=>({...placed({...p,id:"subsidy-"+p.number},placements),width:10,depth:14,name:"Rumah @"+p.username,status:"housing",editable:true})),...publicStoryHomes(placements).map(h=>({...h,residentName:h.name,name:'Rumah '+h.name,width:8,depth:8,editable:true,status:'reserved',detail:h.address+' · Reservasi cerita; kepemilikan akun menunggu verifikasi.'+(signatureHome(h)?' '+signatureHome(h).name:'')})),...CAPITAL_LAYOUT.housingPlots.map(h=>({...h,name:'Fondasi '+h.id,status:'foundation'})),{id:'panggung',name:'Panggung Republik',x:-5,z:-1,width:8,depth:5,status:'built'},...(phase==='after-day2'?[{...CAPITAL_LAYOUT.koplak,id:'koplak',name:'Koplak Desa',status:'built'},{...CAPITAL_LAYOUT.sppg,id:'sppg',name:'SPPG',status:'built'}]:[]),...CIVIC_FACILITIES.filter(f=>built.has(f.id)).map(f=>({...placed(f,placements),editable:true,status:'built'}))];
    items3D=items;sync3D();
    const search=host.querySelector('[data-find]').value.toLowerCase();
    for(const item of items){const match=!search||item.name.toLowerCase().includes(search),g=node('g',{tabindex:0,role:'button','aria-label':item.name,opacity:match?1:.18},image);node('rect',{x:item.x-item.width/2,y:item.z+(item.status==='housing'?-3*(item.front||1):0)-item.depth/2,width:item.width,height:item.depth,rx:1,fill:item.status==='foundation'?'#a99d89':item.name==='Rumah livia'?'#db77a1':'#386b83',stroke:'#f8f2df','stroke-width':.8},g);const title=node('title',{},g);title.textContent=item.name;if(item.editable){g.dataset.asset=item.id;node('circle',{cx:item.x,cy:item.z+(item.front||1)*(item.status==='housing'?4:item.depth/2),r:1.4,fill:'#e8b64e'},g);}const show=()=>{if(item.editable&&worldVerified)editor.select(item,worldVersion);else editor.close();detail('DENAH JAKARTAWA',item.name,item.detail||`${item.status==='foundation'?'Fondasi; status pekerjaan di Dunia bersama':'Bangunan resmi'} · x ${item.x}, z ${item.z} · tapak ${item.width} × ${item.depth} m.`);};activate(g,show);if(item.width>=30){const text=node('text',{x:item.x,y:item.z,'text-anchor':'middle',fill:'#173b45','font-size':5},g);text.textContent=item.name.split(' ').slice(0,3).join(' ');}}
  }
  function drawSite(){
    const destination=WORLD_DESTINATIONS[city],list=host.querySelector('[data-area-list]');list.replaceChildren();
    if(city==='jakarta'){
      map.innerHTML='<svg viewBox="-370 -150 700 600" role="img" aria-label="Siteplan Jakartawa sesuai koordinat game"></svg>';drawJakartawa();
      detail('DENAH IBU KOTA · DUNIA JELAJAH','Jakartawa',worldVerified?`${facilities.filter(f=>f.city==='jakarta'&&f.status==='built').length} fasilitas resmi terbaca dari server. Rumah cerita belum menjadi milik akun tanpa verifikasi.`:'Menunggu keadaan dunia server. Rumah cerita adalah reservasi, bukan milik akun.');
    }else{
      map.innerHTML=sitePlanSvg({city,mini:false});
      detail('LAHAN KOTA · BELUM DIBANGUN',destination.name,'Denah game untuk kota ini masih berupa bentang alam dan belum dibangun. Tidak ada rumah, jalan kota atau fasilitas yang boleh ditampilkan sebagai sudah terbangun.');
    }
    addButton(list,'← Kembali ke kawasan '+destination.name,{openCity:city});
  }
  function setScope(next,nextCity=city,selected){
    if(!initialBox[next]||!WORLD_DESTINATIONS[nextCity])return;leave3D();editor.close();scope=next;city=nextCity;drag=null;
    host.querySelectorAll('button[data-scope]').forEach(b=>{const active=b.dataset.scope===scope;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'step':'false');b.disabled=b.dataset.scope==='site'&&scope==='atlas';});
    host.querySelectorAll('[data-site-control]').forEach(el=>el.hidden=scope!=='site'||city!=='jakarta');
    host.querySelector('[data-city-filter]').value=scope==='atlas'?'':city;
    map.dataset.scope=scope;map.dataset.city=city;
    if(scope==='atlas')drawAtlas();else if(scope==='region')drawRegion(selected);else drawSite();reset();
  }
  host.querySelector('[data-open-3d]').onclick=open3D;
  host.addEventListener('click',e=>{const target=e.target.closest('button[data-scope],[data-open-city],[data-open-district],[data-open-site],[data-zoom],[data-reset]');if(!target)return;if(target.dataset.scope)setScope(target.dataset.scope);else if(target.dataset.openCity)setScope('region',target.dataset.openCity);else if(target.dataset.openDistrict)setScope('region',target.dataset.city,target.dataset.openDistrict);else if(target.dataset.openSite)setScope('site',target.dataset.openSite);else if(target.dataset.zoom){if(city3D)city3D.zoom(+target.dataset.zoom);else zoom(+target.dataset.zoom);}else if(city3D)city3D.fit();else reset();},{signal:abort.signal});
  host.querySelector('[data-city-filter]').onchange=e=>{if(e.target.value)setScope('region',e.target.value);else setScope('atlas');};host.querySelector('[data-find]').oninput=()=>{if(scope==='site'&&city==='jakarta')drawJakartawa();};
  map.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.89);},{passive:false,signal:abort.signal});
  map.addEventListener('pointerdown',e=>{if(editor.picking||e.target.closest('g[role=button]'))return;drag={x:e.clientX,y:e.clientY,box:[...box]};map.setPointerCapture?.(e.pointerId);},{signal:abort.signal});
  map.addEventListener('pointermove',e=>{if(!drag)return;const rect=svg().getBoundingClientRect();box=[drag.box[0]-(e.clientX-drag.x)*box[2]/Math.max(1,rect.width),drag.box[1]-(e.clientY-drag.y)*box[3]/Math.max(1,rect.height),box[2],box[3]];view();},{signal:abort.signal});
  map.addEventListener('pointerup',()=>drag=null,{signal:abort.signal});map.addEventListener('pointercancel',()=>drag=null,{signal:abort.signal});
  async function refreshWorld(){
    if(refreshing||abort.signal.aborted)return;refreshing=true;
    try{const response=await fetch(apiUrl+'?resource=world_state',{cache:'no-store',signal:abort.signal});const data=await response.json();if(!response.ok||!Number.isInteger(data.world?.version)||!Array.isArray(data.facilities))throw Error(data.error||'Status fasilitas dunia belum tersedia.');
      if(data.world.version>=worldVersion&&(data.world.version!==worldVersion||JSON.stringify(data.starterPlots||[])!==JSON.stringify(starterPlots))){placements=data.placements||{};starterPlots=data.starterPlots||[];worldVersion=data.world.version;phase=data.world.phase;facilities=Array.isArray(data.facilities)?data.facilities:[];worldVerified=true;if(scope==='site'&&city==='jakarta'){drawSite();view();editor.preview();}}
      status.textContent=`Dunia jelajah server v${worldVersion} · ${facilities.filter(f=>f.status==='built').length} fasilitas terbangun. Tata wilayah mengikuti keadaan ini.`;
    }catch(error){if(!abort.signal.aborted)status.textContent='Keadaan dunia belum dapat diverifikasi: '+error.message;}
    finally{refreshing=false;}
  }
  host.querySelector('[data-refresh-world]').onclick=refreshWorld;
  setScope('atlas');void refreshWorld();const timer=setInterval(refreshWorld,15000);
  return {dispose(){clearInterval(timer);leave3D();abort.abort();host.replaceChildren();}};
}
