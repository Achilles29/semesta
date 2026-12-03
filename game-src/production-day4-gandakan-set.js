import * as THREE from 'three';
import {createGripRig} from './production-grip-rig.js';

export function createGandakanSet({owned,geometries,materials,textures}) {
  const cube=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(1,1,1,20);
  geometries.add(cube);geometries.add(round);
  const paint=new Map(),market=new THREE.Group(),terrace=new THREE.Group();
  owned.add(market,terrace);
  function piece(parent,color,position,size,geometry=cube){
    if(!paint.has(color)){
      const material=new THREE.MeshStandardMaterial({color,roughness:.78});
      materials.add(material);paint.set(color,material);
    }
    const mesh=new THREE.Mesh(geometry,paint.get(color));
    mesh.position.fromArray(position);mesh.scale.fromArray(size);
    mesh.receiveShadow=true;mesh.castShadow=true;parent.add(mesh);
    return mesh;
  }
  function panel(parent,position,w,h,lines,bg='#ffdf87',color='#173f45'){
    const canvas=document.createElement('canvas');canvas.width=850;canvas.height=Math.round(850*h/w);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
    const row=canvas.height/lines.length;
    for(const [i,line] of lines.entries()){
      ctx.font='900 '+Math.round(row*.67)+'px "Gang Display", sans-serif';
      ctx.fillText(line,425,(i+.5)*row,800);
    }
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
    const mat=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});materials.add(mat);
    const plane=new THREE.PlaneGeometry(w,h);geometries.add(plane);
    const mesh=new THREE.Mesh(plane,mat);mesh.position.fromArray(position);parent.add(mesh);return mesh;
  }
  function legs(parent,x,z,width,depth,height,color){
    for(const side of [-1,1])for(const end of [-1,1]){
      piece(parent,color,[x+side*(width/2-.07),height/2,z+end*(depth/2-.07)],[.09,height,.09]);
    }
  }
  function bench(parent,x,z,width){
    piece(parent,'#ae7951',[x,.43,z],[width,.085,.42]);legs(parent,x,z,width,.42,.4,'#714731');
  }
  piece(market,'#d6bf94',[0,-.10,0],[60,.2,55]);
  for(let i=-3;i<4;i++){
    const x=i*2.65;
    piece(market,i%2?'#e6a959':'#68ae9b',[x,1.38,-3.4],[2.6,2.76,1.25]);
    piece(market,i%2?'#e8d69a':'#d4664a',[x,2.86,-2.96],[2.73,.19,1.96]);
    piece(market,'#44766e',[x,.52,-2.58],[2.35,.98,.55]);
    for(let j=0;j<6;j++)piece(market,j%2?'#81ad51':'#5e933e',[x-.72+j*.29,1.07,-2.49],[.22,.16,.24],round);
  }
  panel(market,[-2.85,1.76,-2.0],1.9,.84,['UPAH MINIMUM JAKARTAWA','3.200.000 / BULAN']);
  panel(market,[2.6,2.15,-2.73],2.2,.52,['PASAR WARGA'],'#156c65','#fff1bd');
  bench(market,0,.32,3.36);
  piece(market,'#a77547',[-.08,.14,.98],[.48,.28,.35]);
  // The terrace occupies the same stage space on the following day; only one set is lit by the scene at a time.
  piece(terrace,'#cfb89b',[0,-.1,0],[50,.2,40]);
  piece(terrace,'#f0ca94',[0,1.65,-1.84],[9,3.3,.23]);
  piece(terrace,'#23776f',[-1.48,1.07,-1.67],[.95,2.14,.12]);
  piece(terrace,'#eed49c',[1.0,1.45,-1.65],[1.64,1.19,.12]);
  for(const x of [.62,1.38])piece(terrace,'#85b6af',[x,1.45,-1.56],[.65,.95,.04]);
  piece(terrace,'#995d45',[0,3.31,-1.18],[9.4,.25,2.1]);
  piece(terrace,'#bd8954',[-.4,.78,.72],[1.56,.09,.68]);legs(terrace,-.4,.72,1.56,.68,.75,'#624d45');
  bench(terrace,-1.01,.12,.55);bench(terrace,1.2,.31,.55);
  const machine='#70a98c';
  piece(terrace,'#396c57',[-.43,.85,.72],[.63,.06,.30]);
  piece(terrace,machine,[-.22,1.01,.72],[.15,.34,.24]);
  piece(terrace,machine,[-.43,1.19,.72],[.57,.13,.24]);
  piece(terrace,machine,[-.66,1.11,.72],[.09,.24,.15]);
  const needle=piece(terrace,'#6e7575',[-.66,.973,.72],[.017,.12,.017]);
  const wheel=piece(terrace,'#375648',[-.11,1.16,.72],[.115,.06,.115],round);wheel.rotation.z=Math.PI/2;
  const spoke=piece(terrace,'#c9c195',[-.075,1.16,.72],[.018,.19,.025]);
  const shirt=new THREE.Group();terrace.add(shirt);shirt.position.set(.04,.838,.74);
  piece(shirt,'#fffae7',[0,0,0],[.36,.015,.40]);
  for(const side of [-1,1])piece(shirt,'#fcf4e1',[side*.22,0,-.08],[.15,.015,.15]).rotation.y=side*.25;
  piece(shirt,'#d5caaa',[.085,.014,-.04],[.10,.008,.10]);
  const stitch=panel(shirt,[.085,.023,-.04],.10,.06,['PB'],'#fff3df','#1c393e');stitch.rotation.x=-Math.PI/2;
  // Hand props follow the V15 grip even when the timeline is scrubbed backwards.
  const ledger=panel(terrace,[.17,.84,.93],.28,.20,['PESANAN','PB · 2.000'],'#fff2ca');
  ledger.rotation.x=-Math.PI/2;
  const rig=createGripRig(THREE);
  function hand(actor,side,point){
    const f=actor.figure;
    rig({model:actor},{x:f.position.x,y:f.position.y,z:f.position.z,yaw:f.rotation.y,handTargets:{[side]:point}});
  }
  const held={};
  for(const id of ['sari','demian','pasca','ida']){
    const prop=new THREE.Group();owned.add(prop);held[id]=prop;
    const book=id==='ida';
    piece(prop,book?'#bc7638':'#203c47',[0,.035,0],book?[.17,.22,.028]:[.077,.14,.014]);
    piece(prop,book?'#ead9a9':'#93c4ca',[0,.04,.012],book?[.13,.16,.009]:[.061,.11,.006]);
  }
  return {pose(sample,actors){
    const n=Number(sample.shot.id.slice(3)),home=n>=19,t=sample.elapsed;
    market.visible=!home;terrace.visible=home;ledger.visible=n>=23;
    const demian=actors.get('demian'),sari=actors.get('sari');
    if(demian&&n>=6&&!home){
      // Raise just the camera hand from the lap. Keep the elbow below the wrist.
      const f=demian.figure;
      const phone=f.localToWorld(new THREE.Vector3(-.22,1.01,.28));
      hand(demian,'R',phone.toArray());
    }
    if(sari&&home&&[19,24,25].includes(n)){
      hand(sari,'L',[-.54,.86,.63]);hand(sari,'R',[-.72,.86,.54]);
    }
    shirt.visible=n>=20;stitch.visible=n===25;
    const sewing=[19,24,25].includes(n)&&t<(n===25?2:3.5);
    needle.position.y=.975+(sewing?.034*Math.sin(31*t):0);
    spoke.rotation.x=sewing?t*11:0;
    for(const [id,prop] of Object.entries(held)){
      const actor=actors.get(id),grip=actor?.figure.userData.getGrip?.('handR');
      if(grip&&prop.parent!==grip)grip.add(prop);
      const visible={sari:n<=5||n>=16&&n<=18,demian:n>=6&&!home,pasca:n===17||n===18,ida:n>=14&&n<=17};
      prop.visible=Boolean(grip&&visible[id]);
    }
  }};
}
