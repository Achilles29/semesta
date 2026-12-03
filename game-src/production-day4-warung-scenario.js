import {markBuiltInEpisode} from './production-episode-origin.js';

const frame=(x,y,z,width,azimuth=0,elevation=.09)=>({target:[x,y,z],width,azimuth,elevation});
const move=(type,from,to,hold=.35)=>({...from,motion:{type,from,to,hold}});

export function day4Scenario(){
  const cast=[
    {id:'ida',name:'Bu Ida',role:'Pemilik lapak',preset:'v15-bu-ratna',position:[-.94,-.66],yaw:.31},
    {id:'demian',name:'Demian',role:'Pelanggan',preset:'v15-warga-demian',position:[-1.38,.90],yaw:.63},
    {id:'pasca',name:'Pasca Bowow',role:'Presiden',preset:'v15-prabowo-inspired',position:[1.16,.24],yaw:-.45}
  ];
  const ida=frame(-.94,1.31,-.64,1.65,.08),demian=frame(-1.36,1.31,.88,1.64,-.14),pasca=frame(1.15,1.32,.24,1.6,.16);
  const food=frame(.04,.99,.14,1.28,0,.65),counter=frame(0,1.15,.0,3.65,.06,.30);
  const shots=[];
  function shot(id,label,duration,focus,framing,caption,gesture='talk',volume=.55){
    const actors=Object.fromEntries(cast.map(c=>[c.id,{at:c.position,yaw:c.yaw,action:'Idle',visible:true,
      ...(c.id===focus?{gesture,expression:gesture==='boast'?'happy':gesture==='shrug'?'confused':'neutral'}:{})}]));
    if(['ladle','count','serve'].includes(id))actors.ida.at=[-.14,-.08];
    if(['swap','dot'].includes(id))actors.pasca.at=[.76,.58];
    if(id==='order')actors.demian.visible=false;
    shots.push({id,label,duration,focus,camera:'close',frame:framing,caption,actors,musicBedVolume:volume});
  }
  shot('headline','Kabar harga rawit merah',4.5,'ida',move('dolly',counter,frame(-.45,.99,.02,2.1,0,.4)), '', 'nod');
  shot('order','Pesanan rapat',4.6,'ida',ida,'Sepuluh nasi buat rapat. Uang belanjanya masih sama.');
  shot('regular','Demian mampir',4.1,'demian',move('truck',frame(-1.9,1.24,.86,2.28),demian),'Bu, sambal saya yang biasa. Yang bikin cegukan.');
  shot('ladle','Takaran warung',3.65,'ida',food,'Biasanya satu centong begini.','nod');
  shot('count','Isi cobek dan sepuluh bungkus',4.45,'ida',move('dolly',food,frame(0,1.09,-.2,2.86,0,.58)),
    'Kalau segini semua, bungkus keempat kebagian bunyi ulekan.');
  shot('promise','Janji Pasca',4.2,'pasca',move('orbit',frame(1.12,1.27,.25,1.96,-.12),pasca),
    'Tenang, Bu. Saya jamin tiap orang tetap dapat satu sendok.','boast');
  shot('hope','Harapan pelanggan',3.5,'demian',demian,'Wah. Cabainya mau ditambah, Pak?','nod');
  shot('swap','Ganti sendok',3.8,'pasca',food,'','self',.12);
  shot('policy','Takaran baru',4.15,'pasca',pasca,'Cabainya tetap. Sendoknya yang kita sesuaikan.','boast');
  shot('dot','Tetes sambal',3.75,'ida',food,'Segini, Pak?','shrug',.10);
  shot('camera','Arahan foto',4.3,'pasca',pasca,'Deketin kameranya, Mas. Biar sambalnya kelihatan.','self');
  shot('macro','Dalam kamera lalu di atas nasi',4.1,'demian',frame(.13,1.055,.40,1.20,0,.75),'','nod',0);
  shot('zoom','Demian mau makan',4.3,'demian',demian,'Pak, saya mau makan. Masa nasinya mesti saya zoom juga?','shrug');
  shot('whose','Siapa yang pesan?',3.9,'pasca',pasca,'Memangnya ini rapat siapa, Bu?','shrug');
  shot('receipt','Nota pesanan',4.85,'ida',frame(-.10,1.15,.29,1.43,0,.14),
    'Rapat harga cabai, Pak. Yang nulis “ekstra pedas” itu Bapak.');
  shot('pay','Pasca membayar tambahan',4.55,'pasca',pasca,'Bu, tambahin rawitnya. Yang ini pakai uang saya.','nod');
  shot('serve','Centong kembali ke tangan Bu Ida',4.65,'ida',move('dolly',food,frame(-.20,1.13,-.12,2.65,0,.45)),
    'Nah, kalau begini baru saya berani ngulek.','nod');
  shot('last','Sendok kecil dikembalikan',3.85,'demian',demian,'Sendok kecilnya simpan, Pak. Buat ngaduk kopi rapat.','nod');
  return markBuiltInEpisode({version:1,episode:'day4',day:4,title:'Satu Orang, Satu Sendok',notice:'DAY 4 · SATU ORANG, SATU SENDOK',kind:'episode',set:'warung',template:'republic-series',props:[],cast,shots});
}
