import * as THREE from 'three';
import {createGripRig} from './production-grip-rig.js';

export function createWarungSet({owned,geometries,materials,textures}){
  const cube=new THREE.BoxGeometry(1,1,1),sphere=new THREE.SphereGeometry(1,12,8),cylinder=new THREE.CylinderGeometry(1,1,1,24);
  [cube,sphere,cylinder].forEach(g=>geometries.add(g));
  const palette=new Map(),staticParts=new Map(),dummy=new THREE.Object3D();
  function material(color){
    if(!palette.has(color)){const m=new THREE.MeshStandardMaterial({color,roughness:.8});palette.set(color,m);materials.add(m);}
    return palette.get(color);
  }
  function staticPart(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(!staticParts.has(shape))staticParts.set(shape,[]);
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    staticParts.get(shape).push([dummy.matrix.clone(),new THREE.Color(color)]);
  }
  function part(parent,shape,color,x,y,z,w,h,d){
    const mesh=new THREE.Mesh(shape,material(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  function label(parent,lines,bg,ink,w,h,x,y,z){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.round(768*h/w);
    const ctx=canvas.getContext('2d'),height=canvas.height;
    ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,height);ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.strokeRect(8,8,752,height-16);
    lines.forEach(([content,size,at])=>{ctx.fillStyle=ink;ctx.font='900 '+Math.round(height*size)+'px "Gang Display",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(content,384,height*at,720);});
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;textures.add(t);
    const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false,side:THREE.DoubleSide});materials.add(m);
    const g=new THREE.PlaneGeometry(w,h);geometries.add(g);const panel=new THREE.Mesh(g,m);parent.add(panel);panel.position.set(x,y,z);return panel;
  }
  staticPart(cube,'#f7c886',0,-.09,0,60,.16,50);
  for(let i=-2;i<=2;i++){
    const x=i*3.2;staticPart(cube,i%2?'#5abdac':'#eda65a',x,1.5,-4.6,3.12,3,2.0);
    staticPart(cube,'#c54a37',x,3.05,-4.45,3.35,.18,2.7,.07);
    staticPart(cube,'#217880',x-.52,1.27,-3.56,.95,2.52,.1);
    staticPart(cube,'#fff1bd',x+.65,1.58,-3.56,.89,.99,.11);
    staticPart(cube,'#55a4ab',x+.65,1.58,-3.48,.76,.8,.06);
  }
  for(const x of [-3.05,3.05])staticPart(cube,'#096e67',x,1.47,-1.56,.12,2.94,.15);
  for(let i=0;i<13;i++){
    const x=(i-6)*.49,color=i%2?'#f9db75':'#e85b3c';
    staticPart(cube,color,x,2.91,-1.2,.5,.12,2.66,.05);
    staticPart(cube,color,x,2.75,.11,.5,.24,.1);
  }
  label(owned,[['WARUNG BU IDA',.73,.50]],'#097b6c','#fff1b9',2.3,.42,-.66,2.24,-1.95);
  staticPart(cube,'#08786b',0,.48,-.04,3.10,.83,1.19);
  for(let i=0;i<16;i++)staticPart(cube,i%2?'#0b9180':'#137d70',-1.46+i*.194,.48,.566,.17,.72,.035);
  staticPart(cube,'#eec38b',0,.83,-.03,3.30,.12,1.34);
  // Ten paper meal boxes waiting on the counter.
  for(let i=0;i<10;i++){
    const x=.36+(i%5)*.205,z=-.39+Math.floor(i/5)*.23;
    staticPart(cube,'#dfa86e',x,.95,z,.18,.085,.19);
    staticPart(cube,'#fff0c8',x,.995,z,.19,.025,.20);
    staticPart(cube,'#e76741',x,1.012,z,.027,.012,.20);
  }
  // An open mortar, a pile of fresh chillies, and one serving of rice.
  staticPart(cylinder,'#46524f',-.53,.944,.27,.275,.105,.237);
  staticPart(sphere,'#ed4934',-.53,1.003,.27,.229,.026,.20);
  for(let i=0;i<27;i++){const a=i*2.4,r=.18*Math.sqrt(i/28);staticPart(sphere,i%2?'#ff9c38':'#bc3226',-.53+r*Math.cos(a),1.027,.27+r*Math.sin(a),.015,.009,.014);}
  staticPart(cube,'#c48445',-1.11,.98,-.14,.54,.14,.36);
  for(let i=0;i<26;i++){const x=-1.31+(i%5)*.086,z=-.26+Math.floor(i/5)*.047;
    staticPart(sphere,i%3?'#f04430':'#c63532',x,1.075,z,.052,.022,.024,0,i*.71,.12);
    staticPart(sphere,'#6b983e',x+.042,1.081,z,.016,.011,.010);
  }
  const px=.13,pz=.40;
  staticPart(cylinder,'#329e9b',px,.927,pz,.33,.035,.247);
  staticPart(cylinder,'#fff6d5',px,.950,pz,.30,.022,.22);
  staticPart(sphere,'#fff7d9',px,.966,pz,.185,.09,.141);
  for(let i=0;i<25;i++){const a=i*2.4,r=Math.sqrt(i/26);staticPart(sphere,'#fffbea',px+r*Math.cos(a)*.164,.97+Math.sqrt(1-r*r)*.085,pz+r*Math.sin(a)*.126,.022,.012,.011,0,a);}
  for(const [geometry,items] of staticParts){
    const mat=material('#ffffff'),mesh=new THREE.InstancedMesh(geometry,mat,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.receiveShadow=true;owned.add(mesh);
  }
  function spoon(size,wood){
    const group=new THREE.Group();owned.add(group);
    part(group,sphere,wood?'#bb783e':'#acbfc1',0,0,0,.15,.032,.105);
    const handle=part(group,cube,wood?'#995a31':'#b5c5c3',.215,.023,0,.36,.035,.047);handle.rotation.z=.12;
    const paste=part(group,sphere,'#da3425',0,.027,0,.106,.032,.072);
    group.scale.setScalar(size);return {group,paste};
  }
  const large=spoon(1,true),small=spoon(.31,false);
  const dot=part(owned,sphere,'#e63726',px,1.055,pz,.044,.017,.033);
  const pestle=part(owned,sphere,'#3e4c4a',-.54,1.16,.22,.06,.19,.059);pestle.rotation.z=-.55;
  const note=label(owned,[['NOTA WARUNG',.13,.13],['10 NASI RAPAT',.16,.34],['HARGA CABAI',.17,.53],['EKSTRA PEDAS',.16,.75],['Pemesan: Pak Pasca',.085,.91]],'#fff1b4','#124b50',.86,.85,-.10,1.43,.76);
  const cash=new THREE.Group();owned.add(cash);
  for(let i=0;i<3;i++)part(cash,cube,i%2?'#4ba68b':'#6cbfa1',i*.032,i*.007,i*.045,.32,.012,.14);
  const cap=new THREE.Group();owned.add(cap);
  part(cap,cylinder,'#1d8a80',0,0,0,.129,.052,.118);
  part(cap,sphere,'#e6ba55',-.018,.058,-.018,.152,.097,.135);
  const phone=new THREE.Group();owned.add(phone);
  part(phone,cube,'#154859',0,0,0,.20,.104,.018);part(phone,cube,'#91d3d0',.069,.028,.013,.030,.027,.009);
  const rig=createGripRig(THREE);
  function reach(actor,side,point){
    if(!actor)return;
    const f=actor.figure,p=f.position;
    rig({model:actor},{x:p.x,y:p.y,z:p.z,yaw:f.rotation.y,handTargets:{[side]:point.toArray()}});
  }
  const serveIds=new Set(['serve','last']);
  const bigBefore=new Set(['ladle','count','promise','hope']);
  return {pose(sample,actors){
    const id=sample.shot.id,t=sample.elapsed;
    const ida=actors.get('ida'),pasca=actors.get('pasca'),demian=actors.get('demian');
    if(ida){ida.head.getWorldPosition(cap.position);cap.position.y+=.145;cap.quaternion.copy(ida.figure.quaternion);}
    phone.visible=['camera','macro','zoom'].includes(id);
    if(phone.visible&&demian){
      phone.position.set(-1.07,1.32,.98);
      phone.rotation.set(-.32,-.4,.04);reach(demian,'L',phone.position);
    }
    const lift=THREE.MathUtils.smoothstep(t,.32,1.28);
    const serving=serveIds.has(id);
    note.visible=id==='receipt';cash.visible=id==='pay'||serving;
    cash.position.set(.78, .92+.31*(id==='pay'?(1-lift):0), .37);
    const switched=!['headline','order','regular',...bigBefore].includes(id);
    large.group.position.set(-.56,1.14,.33);large.group.rotation.set(0,.10,-.12);
    large.group.visible=bigBefore.has(id)||id==='swap'||serving;
    large.paste.visible=id==='ladle'||id==='count'||serving;
    if(id==='ladle'||id==='serve'){
      large.group.position.x=-.53+.55*lift;large.group.position.y=1.08+.19*Math.sin(Math.PI*lift)+.04*lift;
    }
    if(id==='swap')large.group.position.x=-.53-.48*lift;
    small.group.visible=switched;
    small.group.position.set(.38,1.11,.34);small.group.rotation.set(0,-.16,.09);
    if(id==='swap'){small.group.position.x=.88-.53*lift;small.group.position.y=1.02+.15*lift;}
    if(id==='dot'){small.group.position.set(px,1.21-.13*lift,pz);small.group.rotation.z=-.38*lift;}
    if(serving)small.group.position.set(.82,1.012,.42);
    small.paste.visible=id==='swap'||id==='policy'||(id==='dot'&&lift<.7);
    dot.visible=(switched&&!['swap','policy'].includes(id))&&(id!=='dot'||lift>=.7);
    const amount=serving?(id==='serve'?1+3.1*lift:4.1):1;dot.scale.set(.031*amount,.012*amount,.025*amount);
    if(['ladle','count','serve'].includes(id)){
      large.group.rotation.y=-.70;
      const handle=new THREE.Vector3(.34,.05,0);large.group.localToWorld(handle);reach(ida,'L',handle);
    }
    if(['swap','dot'].includes(id)){
      const handle=new THREE.Vector3(.34,.05,0);small.group.localToWorld(handle);reach(pasca,'R',handle);
    }
    if(id==='receipt'){const p=note.position.clone();p.x-=.36;p.y-=.16;reach(ida,'L',p);}
    if(id==='pay')reach(pasca,'R',cash.position);
    pestle.position.y=1.15+(id==='serve'||id==='order'?.07*Math.sin(t*10):0);
  }};
}
