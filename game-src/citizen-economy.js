import {civicDoor} from './jakartawa-layout.js';

const fmt = value => Number(value).toLocaleString('id-ID')+' koin';
const names = {seed:'Benih sawi',sawi:'Ikat sawi',kit:'Kayu dan cat'};
const titles = {work:'Kerja',stall:'Lapak warga',vehicles:'Kendaraan',shop:'Bengkel',home:'Rumah',flats:'Bursa hunian',bag:'Tas & mutasi'};
const designName=id=>(id.startsWith('surya')?'Matahari':'Daun')+' '+(id.endsWith('biru')?'biru':'hijau');
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};

export function mountCitizenEconomy({nav,apiUrl,getFacilities,getPosition,getHome,beforeAction,onChange,onEnter,onRide,signal}){
  const openButton=node('button','Ekonomi warga');openButton.type='button';openButton.hidden=true;
  openButton.dataset.economy='';nav?.append(openButton);
  const url=new URL(apiUrl,document.baseURI);url.searchParams.set('resource','citizen_economy');
  let owner=0,state=null,modal=null,section='work',busy=false,epoch=0,notice='',route='',pending=null,design='daun-hijau',readyTime=0,timer=0;
  let marketPage=0;
  const storageKey=()=>'semesta-economy-pending-'+owner;
  function remember(cmd){
    pending=cmd;
    try{if(cmd)sessionStorage.setItem(storageKey(),JSON.stringify(cmd));else sessionStorage.removeItem(storageKey());}catch{}
  }
  function point(id){
    if(id==='home'){
      const door=getHome?.();return door?{...door,label:'Teras rumah saya',location:'subsidy-'+owner}:null;
    }
    const flat=/^flat-(\d+)$/.exec(id);
    const f=getFacilities().find(v=>v.id===(flat?'hunian':id==='vehicles'?'bengkel':id==='stall'?'pasar':id));
    if(f&&flat)return {...civicDoor(f),location:'facility-hunian',label:'Pintu JR-'+flat[1]};
    return f?{x:f.x,z:f.z+f.front*(f.depth/2+1.5),location:'facility-'+f.id,label:id==='stall'?'Lapak Pasar Warga':f.name}:null;
  }
  function setRoute(id){
    route=id;
    try{if(id)sessionStorage.setItem('semesta-route-'+owner,id);else sessionStorage.removeItem('semesta-route-'+owner);}catch{}
  }
  function target(){const id=route||(state?.cargo?'pasar':'');return id?point(id):null;}
  function near(p){const here=getPosition();return p&&Math.hypot(here.x-p.x,here.z-p.z)<=7;}
  function close(){clearInterval(timer);modal?.close();modal?.remove();modal=null;}
  function button(container,text,fn){
    const b=node('button',text);b.type='button';b.disabled=busy;b.onclick=fn;container.append(b);return b;
  }
  function card(container,title,detail){
    const box=document.createElement('article');box.append(node('h3',title));if(detail)box.append(node('p',detail));container.append(box);return box;
  }
  function go(box,id,label){
    const p=point(id);if(!p){box.append(node('small','Menunggu lokasi dari peta kota.'));return;}
    button(box,label||'Tunjukkan '+p.label,()=>{setRoute(id);close();});
  }
  async function request(cmd=null){
    if(!owner||busy||signal.aborted)return;
    const endpoint=new URL(url);
    if(section==='stall')endpoint.searchParams.set('marketPage',marketPage);
    const run=epoch;busy=true;notice=cmd?'Mencatat transaksi…':'Memeriksa saldo dan barang…';render();
    try{
      if(cmd){
        if(!await beforeAction())throw Error('Posisi belum tersinkron. Coba lagi.');
        if(run!==epoch||signal.aborted)return;
        remember(cmd);
      }
      const res=await fetch(endpoint.href,{method:cmd?'POST':'GET',cache:'no-store',credentials:'same-origin',signal,
        headers:{'Content-Type':'application/json'},...(cmd?{body:JSON.stringify({...cmd,csrfToken:state.csrfToken})}:{})});
      const data=await res.json();if(run!==epoch||signal.aborted)return;
      if(!res.ok){
        if(cmd&&[409,422].includes(res.status))remember(null);
        throw Error(data.error||'Layanan belum tersedia.');
      }
      if(Number(data.citizenId)!==owner||!data.csrfToken)throw Error('Sesi warga berubah.');
      state=data;readyTime=Date.now()+1000*(data.harvestIn||0);notice='';
      if(cmd){
        remember(null);setRoute(cmd.action==='load'?'pasar':cmd.action==='paint'?'home':'');
        notice=cmd.action==='enter'?'':(data.history[0]?.description||'Transaksi selesai')+' · Saldo '+fmt(data.balance);
        if(cmd.action==='buy'){section='home';notice='Kunci JR-'+cmd.unit+' diterima. Sekarang kamu pulang ke sini saat login.';}
        if(cmd.action==='reside')notice='Alamat pulang tersimpan.';
        if(cmd.action==='ebike'){section='vehicles';notice='Sepeda listrik siap dinaiki.';}
        onChange(data);
        if(cmd.action==='enter'){close();onEnter(cmd.unit);}
      }
    }catch(e){if(run===epoch&&!signal.aborted)notice=e.message||'Koneksi terputus.';}
    finally{if(run===epoch&&!signal.aborted){busy=false;render();if(modal&&section==='stall'&&!endpoint.searchParams.has('marketPage'))void request();}}
  }
  function perform(action,extra={}){
    if(pending||busy)return;
    return request({action,...extra,key:Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')});
  }
  function act(box,action,extra={},label=''){
    const [title,where,amount]=state.tasks[action];
    if(where&&!near(point(where)))return go(box,where);
    button(box,label||title+(amount?' · '+(amount>0?'+':'')+fmt(amount):''),()=>perform(action,extra));
  }
  function work(body){
    const cargo=state.cargo;
    let box=card(body,'Angkut barang pasar',cargo?'Muatan ada di tas. Antar ke loket luar Pasar Warga.':'Ambil muatan di gudang, lalu kirim ke pasar. Upah '+fmt(state.tasks.unload[2])+' per perjalanan.');
    act(box,cargo?'unload':'load');
    box=card(body,'Petak sawi di Toko Tani','Satu benih tumbuh dalam 2 menit dan menghasilkan tiga ikat. Bu Ida membeli tiap ikat seharga '+fmt(state.tasks.sell[2])+'.');
    if(state.harvestIn!==null){
      box.append(node('small',readyTime>Date.now()?'Siap panen dalam '+Math.ceil((readyTime-Date.now())/1000)+' detik.':'Sawi siap dipanen.'));
      if(readyTime<=Date.now())act(box,'harvest');
    }else if(Number(state.goods.seed)>0)act(box,'plant');else act(box,'seed');
    if(Number(state.goods.sawi)>0)act(card(body,'Jual ke Bu Ida',state.goods.sawi+' ikat di tas.'),'sell');
  }
  function vehicles(body){
    const bike=card(body,'Sepeda listrik',state.ebike?'Kendaraan ini sudah ada di garasimu.':'Dijual di Bengkel & Bahan Bangunan, Jakartawa. Harga '+fmt(-state.tasks.ebike[2])+'.');
    if(!state.ebike&&!near(point('bengkel')))go(bike,'vehicles');
    else if(!state.ebike)act(bike,'ebike');else act(bike,'ride',{value:state.electric?'bicycle':'electric'},state.electric?'Pakai sepeda biasa':'Pakai sepeda listrik');
    if(state.electric&&onRide)button(bike,'Naik sepeda listrik sekarang',()=>{close();onRide();});
  }
  function workshop(body){
    const art=card(body,'Meja lukis','Satu set kayu dan cat menghasilkan satu papan teras. Bahan '+fmt(-state.tasks.kit[2])+'.');
    if(!Number(state.goods.kit)){act(art,'kit');return;}
    const select=document.createElement('select');select.setAttribute('aria-label','Motif dan warna papan');
    for(const id of state.designs){const option=node('option',designName(id));option.value=id;select.append(option);}
    select.value=design;art.append(select);
    const sample=node('div','');sample.className='economy-sign-preview';art.append(sample);
    const preview=()=>{design=select.value;sample.textContent=(design.startsWith('surya')?'☀ ':'❧ ')+designName(design);sample.style.background=design.endsWith('biru')?'#285672':'#25604c';};
    select.onchange=preview;preview();
    if(near(point('bengkel')))button(art,'Lukis papan ini',()=>perform('paint',{value:design}));else go(art,'bengkel');
  }
  function house(body){
    const unit=Number(state.residenceUnit)||0;
    const rs='RS-'+String(owner).padStart(8,'0');
    const primary=card(body,'Alamat pulang',unit?'JR-'+unit+' · Gedung Hunian Jakartawa':'Rumah jatah '+rs+' · Griya Republik');
    primary.append(node('p','Saat masuk kembali ke Jelajah, kamu tiba di depan rumah ini.'));
    for(const flat of state.flats.filter(f=>Number(f.owner_id)===owner)){
      const n=Number(flat.unit_no);
      const box=card(body,'Kunci JR-'+n,n===unit?'Rumah utama':'Unit milikmu');
      if(near(point('hunian')))button(box,'Masuk JR-'+n,()=>perform('enter',{unit:n}));
      else go(box,'flat-'+n,'Tunjukkan jalan ke JR-'+n);
      if(n!==unit)button(box,'Pulang ke JR-'+n,()=>perform('reside',{unit:n}));
    }
    const grant=card(body,'Rumah jatah '+rs,'Renovasi dan papan teras terpasang di Griya Republik.');
    if(unit)button(grant,'Jadikan rumah jatah alamat pulang',()=>perform('reside',{unit:0}));
    go(grant,'home');
    const canopy=card(body,'Kanopi rumah jatah',state.awning?'Kanopi sudah terpasang di teras.':'Renovasi permanen di Griya Republik · '+fmt(-state.tasks.upgrade[2])+'.');
    if(!state.awning)act(canopy,'upgrade');
    const sign=card(body,'Papan rumah',state.sign?'Terpasang · '+designName(state.sign):'Buat papan di bengkel, lalu pasang di teras.');
    for(const id of state.designs)if(Number(state.goods[id])&&id!==state.sign)act(sign,'install',{value:id},'Pasang '+designName(id));
  }
  function flats(body){
    body.append(node('p','Unit JR berada di gedung hunian Jakartawa. Akta dan kunci berpindah setelah dibayar. Unit yang kamu beli langsung menjadi alamat pulang. Kamu bisa menggantinya di tab Rumah.'));
    button(body,'Perbarui penawaran',()=>request());
    if(!near(point('hunian')))go(body,'hunian');
    for(const f of state.flats){
      const unit=Number(f.unit_no),revision=Number(f.revision),price=Number(f.asking_price),mine=Number(f.owner_id)===owner;
      const box=card(body,'JR-'+unit+' · Lantai '+Math.floor(unit/100),(mine?'Milikmu':f.username?'Milik @'+f.username:'Milik kota')+' · '+(price?fmt(price):'Tidak ditawarkan'));
      if(!near(point('hunian')))continue;
      if(mine){
        button(box,'Masuk unit',()=>perform('enter',{unit}));
        if(price)button(box,'Tarik penawaran',()=>perform('withdraw',{unit,revision}));
        const input=document.createElement('input');input.type='number';input.min=1000000;input.max=500000000;input.step=1;input.value=price||45000000;input.setAttribute('aria-label','Harga jual JR-'+unit);box.append(input);
        button(box,'Tawarkan unit',()=>{const value=input.valueAsNumber;if(input.reportValidity()&&Number.isSafeInteger(value)&&confirm('Tawarkan JR-'+unit+' seharga '+fmt(value)+'?'))perform('list',{unit,revision,price:value});});
      }else if(price)button(box,'Beli unit',()=>{if(confirm('Beli JR-'+unit+' dengan saldo '+fmt(price)+'?'))perform('buy',{unit,revision,price});});
    }
  }
  function stall(body){
    const board=state.stall;
    if(!board){
      if(!busy){body.append(node('p','Data lapak belum tersedia.'));button(body,'Muat lapak',()=>request());}
      return;
    }
    const onsite=near(point('pasar'))||nearStallDoor();
    if(!onsite)go(body,'stall','Tunjukkan lapak di Pasar Warga');
    const sell=card(body,'Titip jual','Satu titipan berisi satu barang. Maksimal 3 titipan aktif dan 12 titipan per 24 jam.');
    const stock=Object.keys(board.catalog).filter(item=>Number(state.goods[item])>0);
    if(!stock.length)sell.append(node('p','Panen sawi di Toko Tani atau lukis papan di bengkel untuk mengisi lapakmu.'));
    else if(onsite&&board.mine.length<3){
      const items=document.createElement('select');items.setAttribute('aria-label','Barang yang dititipkan');
      for(const id of stock){const opt=node('option',board.catalog[id][0]+' · '+state.goods[id]+' di tas');opt.value=id;items.append(opt);}
      const price=document.createElement('input');price.type='number';price.required=true;price.step='1';price.setAttribute('aria-label','Harga jual dalam koin');
      const range=node('small','');
      const select=()=>{const [,min,max]=board.catalog[items.value];price.min=min;price.max=max;price.value=min;range.textContent='Harga per barang '+fmt(min)+' sampai '+fmt(max)+'.';};
      items.onchange=select;select();sell.append(items,price,range);
      button(sell,'Titip satu barang',()=>{if(price.reportValidity()&&Number.isSafeInteger(price.valueAsNumber))perform('offer_goods',{value:items.value,price:price.valueAsNumber});});
    }
    if(board.mine.length){
      body.append(node('h3','Titipan saya'));
      for(const row of board.mine){
        const box=card(body,board.catalog[row.item][0],fmt(row.price)+' · Menunggu pembeli');
        if(onsite)button(box,'Ambil kembali',()=>perform('withdraw_goods',{offerId:Number(row.id)}));
      }
    }
    body.append(node('h3','Dijual warga'));
    if(!board.offers.length)body.append(node('p',marketPage?'Tidak ada penawaran lagi di halaman ini.':'Belum ada dagangan warga lain.'));
    for(const row of board.offers){
      const label=board.catalog[row.item][0];
      const box=card(body,label,'@'+row.username+' · '+fmt(row.price));
      if(onsite)button(box,'Beli satu · '+fmt(row.price),()=>{
        if(confirm('Beli '+label+' dari @'+row.username+' seharga '+fmt(row.price)+'?'))perform('buy_goods',{offerId:Number(row.id),price:Number(row.price)});
      });
    }
    if(board.page>0)button(body,'Halaman sebelumnya',()=>{marketPage=board.page-1;void request();});
    if(board.more)button(body,'Halaman berikutnya',()=>{marketPage=board.page+1;void request();});
    button(body,'Segarkan lapak',()=>request());
  }
  function nearStallDoor(){
    const market=getFacilities().find(f=>f.id==='pasar');
    if(!market)return false;
    const door=civicDoor(market),here=getPosition();
    return Math.hypot(door.x-here.x,door.z-here.z)<=3;
  }
  function bag(body){
    const belongings=state.belongings||{};
    const carried=Object.entries(state.goods).filter(([,q])=>q>0).map(([id,q])=>[(names[id]||(state.designs?.includes(id)?'Papan '+designName(id):id)),q]);
    if(belongings.starterTool)carried.unshift([belongings.starterTool,1]);
    if(belongings.plantInBag)carried.push(['Tanaman sambutan',belongings.plantInBag]);
    const box=card(body,'Di tas',carried.length?'':'Tas masih kosong.');
    for(const [label,quantity] of carried)box.append(node('p',label+' × '+quantity));

    const shipments=[];
    if(belongings.welcomeParcel)shipments.push('Paket sambutan · Serahkan di dalam rumah jatah.');
    if(belongings.constructionKits)shipments.push('Kit konstruksi × '+belongings.constructionKits+' · Antar ke '+(belongings.project||'lokasi proyek')+'.');
    if(state.cargo)shipments.push('Muatan gudang · Antar ke Pasar Warga.');
    for(const order of belongings.marketDeliveries||[]){
      const place=point(order.destination);
      shipments.push(order.item+' · Antar ke '+order.customer+(place?' di '+place.label:'')+'.');
    }
    if(shipments.length){
      const delivery=card(body,'Titipan yang dibawa');
      for(const line of shipments)delivery.append(node('p',line));
    }
    if(belongings.plantOnShelf||state.sign){
      const house=card(body,'Terpasang di rumah');
      if(belongings.plantOnShelf)house.append(node('p','Tanaman sambutan · Rak rumah'));
      if(state.sign)house.append(node('p','Papan '+designName(state.sign)+' · Teras'));
    }
    button(body,'Perbarui tas',()=>request());
    const log=card(body,'Riwayat ekonomi','12 transaksi ekonomi terakhir.');
    for(const r of state.history)log.append(node('p',r.description+' · '+(r.amount>0?'+':'')+fmt(r.amount)));
  }
  function render(){
    if(!modal)return;
    modal.querySelector('[role=status]').textContent=notice;
    const body=modal.querySelector('section');body.replaceChildren();
    if(!state){if(!busy)button(body,'Muat ulang',()=>request());return;}
    body.append(node('b','Saldo '+fmt(state.balance)));
    if(pending){body.append(node('p','Periksa transaksi terakhir agar tercatat satu kali.'));button(body,'Periksa transaksi',()=>request(pending));button(body,'Segarkan sesi',()=>request());return;}
    const tabs=document.createElement('nav');tabs.className='economy-tabs';body.append(tabs);
    for(const [id,title] of Object.entries(titles)){
      const b=button(tabs,title,()=>{section=id;if(id==='stall'){marketPage=0;void request();}else render();});b.setAttribute('aria-pressed',String(id===section));
    }
    ({work,stall,vehicles,shop:workshop,home:house,flats,bag})[section](body);
    if(notice&&!busy)button(body,'Perbarui data',()=>request());
  }
  function open(initialTab,refresh=true){
    if(Object.hasOwn(titles,initialTab))section=initialTab;
    if(!owner||modal)return;modal=document.createElement('dialog');modal.className='market-orders economy-dialog';modal.setAttribute('aria-label','Ekonomi warga');
    modal.innerHTML='<header><h2>Ekonomi warga</h2><button type="button">Tutup</button></header><p role="status"></p><section></section>';
    document.body.append(modal);modal.querySelector('header button').onclick=close;modal.addEventListener('cancel',e=>{e.preventDefault();close();});
    modal.showModal();render();if(refresh)void request();
    timer=setInterval(()=>{if(!busy&&!pending&&section==='work'&&state?.harvestIn!=null&&readyTime>0){render();if(Date.now()>=readyTime)readyTime=0;}},1000);
  }
  openButton.onclick=()=>open();
  function entranceUnit(){
    const units=state?.flats.filter(f=>Number(f.owner_id)===owner)||[];
    const requested=route.startsWith('flat-')?Number(route.slice(5)):0;
    return Number(units.find(f=>Number(f.unit_no)===requested)?.unit_no || state?.residenceUnit || units[0]?.unit_no)||0;
  }
  return {target,open,entranceUnit,
    get trackingStall(){return route==='stall';},
    get trackingWorkshop(){return route==='vehicles';},
    enterResidence(){
      open('home',!state);
      const unit=entranceUnit();if(unit&&!busy&&!pending)void perform('enter',{unit});
    },
    get cropSize(){return state?.harvestIn==null?0:Math.max(.2,Math.min(1,1-(readyTime-Date.now())/120000));},get electric(){return !!state?.electric;},get cargo(){return !!state?.cargo;},
    setCitizen(id){
      if(owner===id)return;epoch++;close();owner=id;marketPage=0;state=null;route='';pending=null;busy=false;notice='';section='work';openButton.hidden=!id;
      if(id){try{route=sessionStorage.getItem('semesta-route-'+id)||'';pending=JSON.parse(sessionStorage.getItem(storageKey()));}catch{}void request();}
    },
    dispose(){epoch++;close();openButton.remove();}
  };
}
