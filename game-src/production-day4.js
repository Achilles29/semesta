import {markBuiltInEpisode} from './production-episode-origin.js';
import {STORY_CLIPS as clips} from './production-audio-catalog.js';

const frames = {
  notice: [-2.85,1.76,-2,2.95], pair: [-.66,1.07,.40,2.36], sari: [.03,1.1,.43,1.55],
  three: [0,1.12,.40,3.8], pasca: [1.21,1.39,.35,1.65], bench: [.52,1.05,.35,2.44],
  crowd: [-.8,1.22,-.1,5.6], ida: [-3.03,1.4,-.80,1.82], ledger: [-.9,1.20,.80,1.62],
  terrace: [0,1.12,.35,3.25], machine: [-.4,1.04,.62,1.27], pocket: [.75,1.2,.44,2.4],
  order: [-.14,1.04,.82,1.5]
};
// Cues point to measured performances. Visual holds cover a chat reply, a receipt or a reaction.
const takes = [
  {n:1,label:'UMK Jakartawa',focus:'sari',frame:'notice',motion:'truck',voice:'day4r5-intro'},
  {n:2,label:'Mesin bekas yang disimpan Sari',focus:'sari',frame:'sari',hold:2.4},
  {n:4,label:'Sisa seratus ribu',focus:'ida',frame:'ida',voice:'day4r5-sisa'},
  {n:5,label:'Jawaban Sari dari lapak',focus:'sari',frame:'sari',hold:3.5},
  {n:6,label:'Presiden turun ke pasar',focus:'pasca',frame:'three',motion:'truck',voice:'day2r2-pasca-01'},
  {n:11,label:'Bu Ida memastikan janjinya',focus:'ida',frame:'ida',voice:'day4r5-janji'},
  {n:12,label:'Pasca mengiyakan',focus:'pasca',frame:'pasca',voice:'day2r2-pasca-09'},
  {n:13,label:'Sari mengangkat tangan',focus:'sari',frame:'bench',voice:'day4r5-saya',hold:1.6},
  {n:14,label:'Arisan jatuh ke Sari',focus:'ida',frame:'ida',voice:'day4r5-arisan'},
  {n:15,label:'Buku arisan Bu Ida',focus:'ida',frame:'ledger',hold:2.65},
  {n:17,label:'Demian minta foto',focus:'demian',frame:'pair',voice:'day4-demian1'},
  {n:18,label:'Transfer dari Pasca',focus:'pasca',frame:'bench',voice:'day3r3-d30',hold:4.1},
  {n:19,label:'Besok sore di teras',focus:'sari',frame:'machine',motion:'dolly',hold:2.5},
  {n:20,label:'Nama Presiden di saku',focus:'pasca',frame:'pocket',voice:'day4-pasca2',hold:3.9},
  {n:21,label:'Harga per huruf',focus:'sari',frame:'terrace',hold:2.1},
  {n:22,label:'Pasca menawar jadi dua huruf',focus:'pasca',frame:'pocket',hold:3.5},
  {n:23,label:'Pesanan pertama Sari',focus:'sari',frame:'order',hold:2.0},
  {n:25,label:'Komen warga',focus:'sari',frame:'terrace',motion:'dolly',voice:'day4r5-cta'}
];
const seats = {sari:[0,.4],demian:[-1.24,.48],pasca:[1.26,.42],ida:[-3.65,-.86]};
const cast = [
  ['sari','Sari','Pekerja pasar','v15-laras',-.32],['demian','Demian','Teman Sari','v15-warga-demian',.85],
  ['pasca','Pasca Bowow','Presiden','v15-prabowo-inspired',-.8],['ida','Bu Ida','Pemilik lapak','v15-bu-ratna',.66]
].map(([id,name,role,preset,yaw])=>({id,name,role,preset,yaw,position:seats[id]}));

function marketActors(n) {
  const actors={
    sari:{action:n<12?'Sit':'Idle',at:seats.sari,yaw:n===13?-1.6:n>=6?.9:-.8,lookAt:n===13?'ida':n<6?'demian':'pasca'},
    demian:{action:'Sit',at:seats.demian,yaw:1.1,lookAt:n<6?'sari':'pasca'},
    pasca:{action:n>=7&&n<=10||n>=15?'Sit':'Idle',at:seats.pasca,yaw:-.95,visible:n>=5,lookAt:n===17?'demian':'sari'},
    ida:{action:'Idle',at:n>=16?[-.9,.03]:seats.ida,yaw:.9,lookAt:'sari'}
  };
  if(n===5)actors.pasca.at=[3.25,.48];
  if(n===6)Object.assign(actors.pasca,{at:[3.25,.48],action:'Walk',to:seats.pasca,activeDuration:2.4});
  if(n===13)Object.assign(actors.sari,{action:'Walk',at:seats.sari,to:[-.08,.98],toHeight:.28,activeDuration:.88});
  if(n===14)Object.assign(actors.sari,{at:[-.08,.98],height:.28});
  if(n===15){
    Object.assign(actors.ida,{action:'Walk',to:[-.9,.03],activeDuration:2.4});
    Object.assign(actors.sari,{action:'Walk',at:[-.08,.98],height:.28,to:seats.sari,toHeight:0,activeDuration:.85});
  }
  if(n===5)actors.sari.expression='sad';
  if([6,8,11].includes(n))actors.pasca.gesture=n===11?'boast':'self';
  return actors;
}
function terraceActors(n) {
  return {
    sari:{action:[19,24,25].includes(n)?'Operate':'Sit',at:[-1.01,.12],yaw:.80,lookAt:'pasca'},
    pasca:{action:n===19?'Walk':n>=24?'Sit':'Idle',at:n===19?[2.4,.93]:n>=24?[1.2,.31]:[1.2,.93],
      ...(n===19?{to:[1.2,.93],activeDuration:2.0}:{}),yaw:-.95,lookAt:'sari',gesture:n===20?'self':'look'},
    demian:{action:'Idle',visible:false},ida:{action:'Idle',visible:false}
  };
}
function cameraFrame(key,motion){
  const [x,y,z,width]=frames[key],to={target:[x,y,z],width,elevation:.12,azimuth:.10};
  if(['terrace','machine','pocket','order'].includes(key))to.azimuth=-.29;
  if(key==='notice')to.azimuth=0;
  if(!motion)return to;
  const from={...to,width:motion==='dolly'?width*1.26:width,azimuth:motion==='orbit'?-.22:to.azimuth,
    target:[x+(motion==='truck'?-.54:0),y+(motion==='crane'?.36:0),z]};
  return {...to,motion:{type:motion,from,to,hold:.36}};
}
export function day4Scenario() {
  const shots=takes.map(({n,label,focus,frame,motion,voice,hold=0})=>{
    const offset=.10, tail=n===6||n===12?.32:.16;
    const duration=Math.max(hold,voice?Math.ceil((offset+clips[voice].duration+tail)*100)/100:1);
    const actors=n<19?marketActors(n):terraceActors(n);
    if(n===13)Object.assign(actors.sari,{gesture:'self',lookAt:'pasca'});
    return {id:'r5-'+String(n).padStart(2,'0'),label,focus,duration,camera:'close',
      frame:cameraFrame(frame,motion),caption:'',speeches:voice?[{key:voice,offset}]:[],actors,
      musicBedVolume:n>=11&&n<=17||n>=20&&n<=23?0:.25};
  });
  return markBuiltInEpisode({version:1,episode:'day4',day:4,title:'Saya Gandakan. Pakai Uang Pribadi.',
    kind:'episode',set:'gandakan',template:'republic-series',props:[],cast:structuredClone(cast),shots});
}
