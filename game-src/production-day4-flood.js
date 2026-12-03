import script from './production-day4-flood-script.json' with {type:'json'};
import audio from './production-day4-flood-audio.json' with {type:'json'};
import {markBuiltInEpisode} from './production-episode-origin.js';

const frame=(x,y,z,width,azimuth=0,elevation=.15)=>({target:[x,y,z],width,azimuth,elevation,fov:45});
const move=(type,from,to,hold=.18)=>({...to,motion:{type,from,to,hold}});
const pair=frame(.8,1.05,3.1,5,.08),president=frame(2.8,1.25,3.2,2.15,-.15),resident=frame(-1,1.2,3.4,2.15,.15);
const lines=Object.fromEntries(script.lines.map(line=>[line.id,line]));
export const FLOOD_CAST=[
  ['demian','Demian','v15-warga-demian',[-1,3.4],1.45],
  ['pasca','Pasca Bowow','v15-prabowo-inspired',[2.8,3.2],-1.45],
  ['xel','Xel','v15-warga-xel',[3.2,.6],1.2],
  ['ardhy','aku.ardhyy','v15-warga-aku-ardhyy',[8,3.2],-1.6],
  ['ammar','ammarhddhhjj3','v15-warga-ammarhddhhjj3',[-4.6,1.8],1.6],
  ['sheaza','sheaza','v15-warga-sheaza',[1,6.7],Math.PI],
  ['sari','Sari','v15-laras',[-5.4,3.8],1.2],
  ['zizi','zizi','v15-warga-zizi',[10.3,5.5],-1.2]
].map(([id,name,preset,position,yaw])=>({id,name,preset,position,yaw}));

export function day4Scenario(){
  const shots=[];let state={water:1,lift:0,sandal:'floating',pump:false,work:false};
  let places=Object.fromEntries(FLOOD_CAST.map(c=>[c.id,{at:c.position,yaw:c.yaw}]));
  function add(id,label,duration,focus,framing,changes={},acting={},extra={}){
    state={...state,...changes};const line=lines[id],key='day4r6-'+id,clip=audio[key],offset=.12;
    const cast=Object.fromEntries(FLOOD_CAST.map(c=>[c.id,{action:'Idle',...places[c.id],lookAt:c.id==='pasca'?'demian':'pasca'}]));
    Object.entries(acting).forEach(([id,cue])=>Object.assign(cast[id],cue));
    if(line&&line.speaker!=='narrator')Object.assign(cast[line.speaker],{gesture:'talk',...acting[line.speaker]});
    if(['rig','lift','drain','relief','credit','correction','cut','live','reaction','question'].includes(id))cast.ardhy.action='Sit';
    if(['credit','correction','cut','live','reaction','question'].includes(id))cast.pasca.yaw=-.60;
    shots.push({id,label,duration:clip?Math.max(duration,Math.ceil((offset+clip.duration+.16)*100)/100):duration,focus,camera:'close',frame:framing,
      caption:clip?'':line?.text||'',speeches:clip?[{key,offset}]:[],...(line&&!clip?{plannedSpeech:key,plannedVoice:{speaker:line.speaker,text:line.text}}:{}),
      actors:cast,flood:structuredClone(state),musicBedVolume:.28,...extra});
    for(const [id,cue] of Object.entries(cast))places[id]={at:cue.to||cue.at,yaw:cue.yaw};
  }
  add('intro','Kota Day 3 sesudah hujan',7,'demian',move('descent',frame(-24,4,30,105,-.35,1.8),frame(-.8,.6,1.9,5.2,.15,.7),.1),{},
    {demian:{at:[-1,0],action:'Walk',to:[-1,2.4],activeDuration:2.3,delay:3.9,lookAt:'camera'}},{overlay:'DAY 4 · HUJAN PERTAMA'});
  add('drift','Sandal hanyut di depan rumah bernama',2.2,'demian',move('truck',frame(-.7,.2,1.5,2,0,.38),frame(-1.5,.2,2.4,2,0,.38)),{},
    {demian:{at:[-1,2.4],action:'Walk',to:[-1,3.4],activeDuration:1.1,expression:'surprised'}});
  add('sandal','Demian mengejar sandalnya',3.5,'demian',resident,{sandal:'hand'},{demian:{gesture:'shrug',expression:'surprised'}});
  add('report','Laporan Pasca',3.4,'pasca',move('dolly',frame(2.8,1.25,3.2,2.7,-.15),president),{},{pasca:{gesture:'boast',expression:'happy'}});
  add('wet','Demian menunjukkan sandal basah',3.1,'demian',resident,{}, {demian:{gesture:'shrug',expression:'confused'},pasca:{expression:'confused'}});
  add('deny','Pasca menunjuk sisi yang tergenang',2.6,'pasca',president,{pump:true},{pasca:{action:'Point',gesture:'dismiss'}});
  add('hose','Selang memindahkan air ke sisi warga',2.6,'ammar',move('truck',frame(1.6,.35,2,3.2,0,.48),frame(-3.7,.35,2,4,0,.48)),{},
    {ammar:{action:'Operate',lookAt:'demian'},sari:{gesture:'stop',expression:'surprised'}},{musicBedVolume:.13});
  add('pump','Demian memprotes pompa',2.7,'demian',pair,{}, {demian:{gesture:'stop',expression:'angry'},pasca:{expression:'confused'}});
  add('trace','Xel menelusuri saluran',3,'xel',move('truck',frame(1.5,.45,.2,3.8,0,.58),frame(4.1,.45,.2,3.8,0,.58)),{pump:false},
    {xel:{action:'Walk',at:[1.2,.6],to:[3.2,.6],activeDuration:2,lookAt:'ardhy'}});
  add('found','Saluran terhalang fondasi',3.8,'xel',frame(3.7,1,.2,3.7,-.1,.23),{}, {xel:{action:'Point',lookAt:'pasca'}});
  add('sign','Papan pujian yang menutup saluran',3.1,'xel',move('crane',frame(4.7,.3,-.1,2.2,0,.4),frame(4.7,2,-.1,4.5,0,.17)),{}, {},{musicBedVolume:0});
  add('award','Pasca membela papan penghargaan',2.8,'pasca',president,{}, {pasca:{gesture:'self',expression:'happy'}});
  add('thanks','Demian menghubungkan pujian dan saluran',4.5,'demian',pair,{}, {demian:{gesture:'shrug'},pasca:{expression:'angry'}});
  add('careful','Pasca takut fotonya lecet',3.3,'pasca',president,{}, {pasca:{gesture:'stop',expression:'surprised',lookAt:'ardhy'}});
  add('choice','Operator meminta prioritas',3.5,'ardhy',frame(8,1.2,3.2,2.4,-.16),{}, {ardhy:{gesture:'shrug',lookAt:'pasca'}});
  add('order','Pasca mengaku memberi perintah',3.1,'pasca',president,{}, {pasca:{gesture:'dismiss',expression:'angry',lookAt:'xel'}});
  add('secure','Petugas mengamankan batas kerja',3.4,'ammar',frame(4,.9,1.5,10,.25,.5),{work:true},{
    ammar:{action:'Walk',to:[2,2.2],activeDuration:3.2},ardhy:{action:'Walk',to:[8,.4],activeDuration:2.5},xel:{action:'Point',lookAt:'ardhy'}},{sound:'okeGas',musicOffset:18,musicVolume:.54});
  add('rig','Operator masuk kabin; sling dikaitkan',2.8,'ardhy',frame(7.6,1.4,.4,4.3,.25,.2),{},
    {ardhy:{action:'Sit'},ammar:{action:'Point'},xel:{action:'Build'}},{sound:'okeGas',musicOffset:21.4,musicVolume:.54});
  add('lift','Fondasi diangkat dari jalur air',4.2,'xel',move('orbit',frame(5.7,1.5,-.1,7,-.2,.3),frame(5.7,1.5,-.1,7,.25,.3)),{lift:[0,1]},
    {ardhy:{action:'Sit'},ammar:{action:'Point'},xel:{action:'Point'}},{sound:'okeGas',musicOffset:24.2,musicVolume:.54});
  add('drain','Air mengalir lewat saluran terbuka',3.3,'xel',frame(4.7,.2,0,2.8,-.12,.7),{lift:1,water:[1,.05]},
    {ardhy:{action:'Sit'},xel:{action:'Build'}},{sound:'okeGas',musicOffset:28.4,musicVolume:.54});
  add('relief','Warga kembali memakai jalan',2.8,'demian',move('dolly',pair,frame(.9,1.2,2.6,7.5,.08,.25)),{water:.05,work:false},
    {demian:{expression:'happy'},sari:{action:'Walk',to:[-3.7,3.8],activeDuration:2.1},sheaza:{action:'Walk',to:[1,5.8],activeDuration:1.3},xel:{action:'Walk',to:[5.5,1.2],activeDuration:2.4},ammar:{action:'Walk',to:[5.8,3.7],activeDuration:2.7}},{musicBedVolume:.4});
  add('credit','Pasca mengambil kredit di depan ponsel',3.1,'pasca',president,{}, {pasca:{gesture:'boast',lookAt:'sheaza',expression:'happy'}});
  add('correction','Demian masuk ke rekaman',3.3,'demian',pair,{}, {demian:{gesture:'talk'},pasca:{expression:'angry'}});
  add('cut','Permintaan menghapus rekaman',2.5,'pasca',president,{}, {pasca:{gesture:'stop',lookAt:'sheaza'}},{musicBedVolume:0});
  add('live','Sheaza memperlihatkan siaran langsung',1.8,'sheaza',frame(1,1.25,5.8,2.2,2.65,.12),{}, {sheaza:{gesture:'look',lookAt:'pasca'}},{musicBedVolume:0});
  add('reaction','Senyum Pasca kembali untuk kamera',1.7,'pasca',president,{}, {pasca:{gesture:'look',expression:'happy',lookAt:'sheaza'}},{musicBedVolume:0});
  add('question','Usulan kebutuhan kota berikutnya',6.5,'demian',move('crane',pair,frame(1,1,1.8,14,.1,.65)),{},
    {pasca:{gesture:'self',lookAt:'sheaza'}},{overlay:'FASILITAS APA YANG HARUS DIBERESKAN?',musicBedVolume:.4});
  return markBuiltInEpisode({version:1,episode:'day4',day:4,title:script.title,...(Object.keys(audio).length<script.lines.length?{notice:'DRAF DAY 4 · REKAMAN SUARA BELUM LENGKAP'}:{}),kind:'episode',set:'flood',template:'republic-series',props:[],cast:structuredClone(FLOOD_CAST),shots});
}
