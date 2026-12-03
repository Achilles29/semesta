// Draft edits stay in the inspector until the versioned admin publication succeeds.
export function mountPlacementEditor(form,map,{apiUrl,onSaved,onPreview,signal}){
  form.innerHTML='<strong data-name></strong><label>Posisi X<input name="x" type="number" step=".5" required></label><label>Posisi Z<input name="z" type="number" step=".5" required></label><label>Hadap jalan<select name="front"><option value="-1">Utara</option><option value="1">Selatan</option></select></label><button type="button" data-pick>Pilih titik di peta</button><button type="submit">Simpan ke jelajah</button><button type="button" data-cancel>Batal</button><p role="status"></p>';
  const x=form.elements.x,z=form.elements.z,front=form.elements.front,msg=form.querySelector('p'),pick=form.querySelector('[data-pick]');
  let current=null,version=0,picking=false,saving=false,marker=null;let drag=null,suppressClick=false;
  function close(){current=null;onPreview?.(null);form.hidden=true;picking=false;marker?.remove();marker=null;map.classList.remove('picking-position');}
  function preview(){
    marker?.remove();marker=null;
    if(!current||!x.value||!z.value)return;
    onPreview?.({id:current.id,x:Number(x.value),z:Number(z.value),front:Number(front.value)});
    const svg=map.querySelector('svg');if(!svg)return;
    const ns=svg.namespaceURI;
    marker=document.createElementNS(ns,'g');marker.setAttribute('pointer-events','none');
    marker.setAttribute('transform','translate('+Number(x.value)+' '+Number(z.value)+')');
    const rect=document.createElementNS(ns,'rect');
    for(const [attr,val] of Object.entries({x:-current.width/2,y:-current.depth/2+(current.status==='housing'?-3*Number(front.value):0),width:current.width,height:current.depth,fill:'#f5c95f',opacity:'.72',stroke:'#533b15','stroke-width':1.2}))rect.setAttribute(attr,val);
    const door=document.createElementNS(ns,'circle');door.setAttribute('cy',Number(front.value)*(current.status==='housing'?4:current.depth/2));door.setAttribute('r',2);door.setAttribute('fill','#984722');
    marker.append(rect,door);svg.append(marker);
  }
  function select(asset,worldVersion){
    if(saving)return;
    close();current=asset;version=worldVersion;x.value=asset.x;z.value=asset.z;front.value=asset.front===-1?'-1':'1';
    form.querySelector('[data-name]').textContent=asset.name;form.hidden=false;msg.textContent='Geser aset terpilih, ubah koordinat, atau pilih titik di peta. Titik jingga menandai sisi pintu.';preview();
  }
  function worldPoint(e){
    const svg=map.querySelector('svg'),point=svg.createSVGPoint();point.x=e.clientX;point.y=e.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }
  function put(px,pz){x.value=Math.round(px*2)/2;z.value=Math.round(pz*2)/2;preview();}
  map.addEventListener('pointerdown',e=>{
    const id=e.target.closest('[data-asset]')?.dataset.asset;
    if(!current||id!==current.id||picking||saving)return;
    drag={pointer:e.pointerId,start:worldPoint(e),cx:e.clientX,cy:e.clientY,x:Number(x.value),z:Number(z.value),moved:false};
  },{signal});
  map.addEventListener('pointermove',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)<4)return;
    drag.moved=true;map.setPointerCapture?.(e.pointerId);
    const end=worldPoint(e);put(drag.x+end.x-drag.start.x,drag.z+end.y-drag.start.y);
  },{signal});
  const endDrag=()=>{if(drag?.moved){suppressClick=true;setTimeout(()=>suppressClick=false,0);}drag=null;};
  map.addEventListener('pointerup',endDrag,{signal});map.addEventListener('pointercancel',endDrag,{signal});
  pick.onclick=()=>{picking=true;map.classList.add('picking-position');msg.textContent='Ketuk posisi baru di denah.';};
  map.addEventListener('click',e=>{
    if(suppressClick){e.stopImmediatePropagation();return;}
    if(!picking||!current)return;
    e.stopImmediatePropagation();e.preventDefault();
    const world=worldPoint(e);put(world.x,world.y);picking=false;map.classList.remove('picking-position');msg.textContent='Pratinjau siap. Simpan untuk menerapkan.';preview();
  },{capture:true,signal});
  form.oninput=preview;form.querySelector('[data-cancel]').onclick=close;
  form.onsubmit=async e=>{
    e.preventDefault();if(saving||!current)return;
    const asset=current,changes={assetId:asset.id,x:x.valueAsNumber,z:z.valueAsNumber,front:Number(front.value)};
    if(!Number.isFinite(changes.x)||!Number.isFinite(changes.z)){msg.textContent='Isi kedua koordinat.';return;}
    saving=true;for(const control of form.elements)control.disabled=true;msg.textContent='Menyimpan posisi…';
    try{
      const url=apiUrl+'?resource=world_admin',options={credentials:'same-origin',cache:'no-store',signal};
      const auth=await fetch(url,options),state=await auth.json();if(!auth.ok)throw Error(state.error||'Sesi admin perlu diperbarui.');
      const payload={resource:'world_admin',action:'place_asset',...changes,expectedVersion:version,csrfToken:state.csrfToken,requestId:crypto.randomUUID(),reason:'Penataan aset '+asset.id+' melalui Tata Wilayah'};
      const response=await fetch(url,{...options,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),saved=await response.json();
      if(!response.ok)throw Error(saved.error||'Posisi belum tersimpan.');
      close();await onSaved(saved);
    }catch(error){if(!signal.aborted)msg.textContent=error.message;}
    finally{saving=false;for(const control of form.elements)control.disabled=false;}
  };
  close();return {select,close,preview,put(px,pz){if(!current||saving)return;put(px,pz);picking=false;map.classList.remove('picking-position');},get id(){return current?.id;},get saving(){return saving;},get active(){return !!current;},get picking(){return picking;}};
}
