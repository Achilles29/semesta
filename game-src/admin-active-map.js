import {atlasSvg} from './republic-map.js';
import {projectRegionalPoint,WORLD_DESTINATIONS} from './republic-world-layout.js';

export function mountActiveMap(apiUrl){
  const map=document.querySelector('[data-live-map]');
  const list=document.querySelector('[data-live-list]');
  const status=document.querySelector('[data-live-status]');
  map.innerHTML=atlasSvg();
  function marker(x,z,label,kind){
    const point=projectRegionalPoint(x,z);
    const node=document.createElement('span');
    node.className=kind;
    node.textContent=label;
    node.style.left=Math.max(1,Math.min(99,point.x))+'%';
    node.style.top=Math.max(2,Math.min(98,point.y))+'%';
    map.append(node);
  }
  for(const city of Object.values(WORLD_DESTINATIONS))marker(city.center.x,city.center.z,city.name,'live-city');
  let stopped=false,timer;
  async function refresh(){
    try{
      if(document.hidden)return;
      const url=new URL(apiUrl,document.baseURI);
      url.searchParams.set('resource','active_players');
      const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error('Posisi belum dapat dimuat.');
      const {players}=await res.json();
      if(stopped)return;
      map.querySelectorAll('.live-player').forEach(n=>n.remove());
      list.replaceChildren();
      players.forEach((p,i)=>{
        marker(p.x,p.z,String(i+1),'live-player');
        const item=document.createElement('li');
        item.textContent=(i+1)+'. @'+p.username+' · '+WORLD_DESTINATIONS[p.city].name+' · '+(p.inside?'Di rumah':p.inBuilding?'Di dalam gedung':'Menjelajah')+' ('+Math.round(p.x)+', '+Math.round(p.z)+')';
        list.append(item);
      });
      status.textContent=players.length+' warga aktif · '+new Date().toLocaleTimeString('id-ID');
    }catch{status.textContent='Posisi belum diperbarui. Mencoba lagi…';}
    finally{if(!stopped)timer=setTimeout(refresh,4000);}
  }
  window.addEventListener('pagehide',e=>{if(!e.persisted){stopped=true;clearTimeout(timer);}},{once:true});
  void refresh();
}
