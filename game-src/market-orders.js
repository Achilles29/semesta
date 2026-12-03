const coins=value=>new Intl.NumberFormat('id-ID').format(value)+' koin';

export function mountMarketOrders({nav,apiUrl,getFacilities,getPosition,beforeAction,onPaid,signal}){
  const button=document.createElement('button');button.type='button';button.dataset.marketOrders='';button.textContent='Pesanan pasar';nav?.append(button);
  const url=new URL(apiUrl,document.baseURI);url.searchParams.set('resource','market_orders');
  let owner=0,data=null,dialog=null,tracking=false,busy=false,sequence=0,notice='',failed=false;
  let activeId=null;
  const active=()=>data?.orders[activeId];
  function point(id){
    const f=getFacilities().find(row=>row.id===id);
    return f?{x:f.x,z:f.z+(f.front||1)*(f.depth/2+1.5),label:f.name,location:'facility-'+f.id}:null;
  }
  function target(){
    const order=active();
    if(order)return point(data.progress[activeId]==='carrying'?order.destination:order.pickup);
    if(tracking)return point('pasar');
    return null;
  }
  const near=p=>p&&Math.hypot(getPosition().x-p.x,getPosition().z-p.z)<=7;
  const name=id=>getFacilities().find(f=>f.id===id)?.name||id;
  function update(){
    if(button.hidden!==!owner)button.hidden=!owner;
    const t=target(),onSite=near(t),order=active();
    const label=order?(data.progress[activeId]==='carrying'?(onSite?'Serahkan paket':'Bawa paket'):(onSite?'Ambil barang':'Ambil pesanan')):'Pesanan pasar';
    if(button.textContent!==label)button.textContent=label;
  }
  function close(){if(dialog){dialog.close();dialog.remove();dialog=null;}}
  function element(tag,text){const el=document.createElement(tag);el.textContent=text;return el;}
  function action(container,text,fn){
    const b=element('button',text);b.type='button';b.disabled=busy;b.onclick=fn;container.append(b);return b;
  }
  function route(container,id){
    action(container,'Tunjukkan '+name(id)+' di peta',()=>{tracking=true;update();close();});
  }
  function render(){
    update();if(!dialog)return;
    const body=dialog.querySelector('section'),status=dialog.querySelector('[role=status]');
    status.textContent=notice;body.replaceChildren();
    if(!data){
      if(!busy)action(body,'Muat ulang',()=>request());
      return;
    }
    const order=active(),done=Object.values(data.progress).filter(s=>s==='delivered').length;
    body.append(element('small',done+'/3 pesanan selesai · Saldo '+coins(data.balance)));
    if(order){
      const carrying=data.progress[activeId]==='carrying',id=carrying?order.destination:order.pickup;
      body.append(element('h3',order.title),element('p',carrying?'Tas kurir berisi '+order.goods[order.item]+'. Temui '+order.customer+' di depan '+name(id)+'.':'Ambil '+order.goods[order.item]+' di loket luar '+name(id)+'.'));
      if(!near(point(id)))route(body,id);
      else if(carrying)action(body,'Serahkan kepada '+order.customer,()=>request({order:activeId,action:'deliver'}));
      else for(const [item,label] of Object.entries(order.goods))action(body,label,()=>request({order:activeId,action:'collect',item}));
    }else{
      const atMarket=near(point('pasar'));
      if(done<3){
        body.append(element('p',atMarket?'Pilih satu pesanan untuk dibawa.':'Ambil pesanan dari papan di depan Pasar Warga. Loket luar melayani kurir sepanjang hari.'));
        if(!atMarket)route(body,'pasar');
      }else body.append(element('h3','Kurir Pasar Jakartawa'),element('p','Ketiga pelanggan sudah menerima kirimanmu.'));
      for(const [key,o] of Object.entries(data.orders)){
        const card=document.createElement('article');body.append(card);card.append(element('h3',o.title),element('p',name(o.pickup)+' → '+o.customer+' di '+name(o.destination)),element('b',coins(o.reward)));
        if(data.progress[key]==='delivered')card.append(element('small','✓ Terkirim dan dibayar'));
        else if(atMarket)action(card,'Ambil pesanan',()=>request({order:key,action:'accept'}));
      }
    }
    if(failed&&!busy)action(body,'Periksa progres di server',()=>request());
  }
  async function request(change){
    if(!owner||signal.aborted||busy)return;
    const token=++sequence;busy=true;failed=false;notice=change?'Memproses pesanan…':'Memuat pesanan…';render();
    try{
      if(change){
        if(!await beforeAction())throw Error('Posisi belum tersinkron. Coba lagi di dekat loket.');
        if(sequence!==token||signal.aborted)return;
      }
      const res=await fetch(url.href,{method:change?'POST':'GET',credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json'},...(change?{body:JSON.stringify({...change,csrfToken:data.csrfToken})}:{})});
      const saved=await res.json();
      if(sequence!==token||signal.aborted)return;
      if(!res.ok)throw Error(saved.error||'Pesanan gagal disimpan.');
      if(Number(saved.citizenId)!==owner||!saved.orders||!saved.csrfToken)throw Error('Sesi warga berubah. Masuk kembali.');
      data=saved;activeId=Object.keys(saved.progress).find(key=>saved.progress[key]!=='delivered')||null;
      notice='';
      if(change?.action==='accept')notice='Pesanan tercatat. Penanda menunjukkan lokasi pengambilan.';
      if(change?.action==='collect')notice='Barang masuk tas kurir. Ikuti penanda ke penerima.';
      if(change?.action==='deliver'){
        tracking=false;const o=saved.orders[change.order];notice=o.customer+' — “'+o.thanks+'” Upah '+coins(o.reward)+' tercatat.';onPaid();
      }
    }catch(error){if(sequence===token&&!signal.aborted){failed=true;notice=error.message||'Koneksi terputus. Periksa progres lalu coba lagi.';}}
    finally{if(sequence===token&&!signal.aborted){busy=false;render();}}
  }
  function open(){
    if(!owner||dialog)return;
    dialog=document.createElement('dialog');dialog.className='market-orders';dialog.setAttribute('aria-label','Pesanan Pasar Warga');
    dialog.innerHTML='<header><h2>Pesanan Pasar Warga</h2><button type="button" aria-label="Tutup pesanan">Tutup</button></header><p role="status"></p><section></section>';
    document.body.append(dialog);dialog.querySelector('header button').onclick=close;
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.showModal();render();void request();
  }
  button.hidden=true;button.onclick=open;
  return {update,target,open,get carrying(){return data?.progress[activeId]==='carrying';},
    setCitizen(id){id=Number(id)||0;if(id===owner)return;sequence++;owner=id;data=null;activeId=null;tracking=busy=failed=false;notice='';close();update();if(id)void request();},
    dispose(){sequence++;close();button.remove();}};
}
