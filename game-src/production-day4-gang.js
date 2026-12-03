import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createGripRig} from './production-grip-rig.js';

export function createGangSet({owned,geometries,materials,textures}) {
  // Bake the street into one draw call. Movable parcel parts and the hand props stay separate.
  const boxes=[], unit=new THREE.BoxGeometry(1,1,1), orb=new THREE.IcosahedronGeometry(1,1);
  const painted=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,toneMapped:false});
  materials.add(painted);
  function solid(color,x,y,z,w,h,d,rx=0,rz=0,shape=unit) {
    const geometry=shape.index?shape.toNonIndexed():shape.clone();
    const matrix=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),new THREE.Vector3(w,h,d));
    geometry.applyMatrix4(matrix);
    const tint=new THREE.Color(color), colors=new Float32Array(geometry.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3)); boxes.push(geometry);
  }
  const leaves=(x,y,z,size,color)=>solid(color,x,y,z,size,size*.85,size,0,.4,orb);
  solid('#c1db72',0,-.17,-3,90,.3,45);
  solid('#bcc4ce',0,-.07,2,65,.15,5.6);
  solid('#ffce86',0,.025,-1.12,60,.11,1.35);
  for (const [i,wall] of ['#2ebbb0','#ffb94e','#f57e83','#7abad9','#ffbd65'].entries()) {
    const x=(i-2)*3.42;
    solid(wall,x,1.45,-3.6,3.18,2.9,2.4);
    solid('#fff0c9',x,2.83,-2.37,3.3,.16,.22);
    solid(i%2?'#e86442':'#2c72a5',x,3.04,-3.0,3.53,.16,1.73,.22);
    solid(i%2?'#ce4a38':'#215f91',x,3.04,-4.54,3.53,.16,1.65,-.22);
    for(let tile=0;tile<12;tile++) {
      solid(i%2?'#f38250':'#348cb6',x-1.58+tile*.286,3.105,-3.0,.045,.055,1.70,.22);
    }
    solid('#ffe5ab',x+.65,2.04,-2.26,1.17,.095,.39,.10);
    solid('#ce7651',x+.66,1.08,-2.16,.96,.16,.25);
    for(let flower=0;flower<5;flower++){
      const fx=x+.28+flower*.18;
      leaves(fx,1.23,-2.13,.096,'#52ae65');
      leaves(fx+.02,1.29,-2.09,.056,flower%2?'#ffe470':'#ff6484');
    }
    solid('#007d79',x-.47,.98,-2.36,.67,1.9,.09);
    solid('#ffe080',x-.28,.96,-2.29,.065,.08,.07);
    solid('#fff5c8',x+.65,1.49,-2.35,.93,.91,.10);
    solid('#427f9d',x+.65,1.49,-2.28,.76,.76,.04);
    solid('#ffedbd',x+.65,1.49,-2.25,.05,.77,.06);
    solid('#db7951',x-.97,.28,-1.56,.36,.48,.37);
    leaves(x-.97,.65,-1.56,.33,'#39944c');
    for(const dx of [-1.38,1.38]) {
      solid('#ffdc96',x+dx,.63,-1.15,.24,1.26,.26);
      solid('#fff3ca',x+dx,1.28,-1.15,.33,.10,.34);
    }
    for(let j=0;j<11;j++)solid('#05984e',x-1.14+j*.229,.58,-1.15,.145,1.09,.085);
    for(const y of [.24,.88])solid('#137243',x,y,-1.13,2.56,.11,.12);
    solid('#167343',x,1.13,-1.15,2.59,.075,.12);
  }
  // Plastered gatepost. Two screw holes remain visible until the plate is mounted.
  solid('#ffdc98',.04,.85,-.99,.67,1.67,.36);
  solid('#fff2c7',.04,1.72,-.99,.76,.10,.48);
  for(const dx of [-.17,.17])solid('#815b3e',.04+dx,1.36,-.801,.034,.034,.012);
  for(const x of [-8,-4.7,4.7,8]) {
    solid('#966441',x,1.75,-5.3,.30,3.5,.34);
    leaves(x,3.7,-5.3,1.33,'#40ac63'); leaves(x+.69,3.65,-5.25,.87,'#84cf5b');
  }
  for(let i=0;i<8;i++) {
    const x=-18+i*5;
    leaves(x,1,-12,3.9,i%2?'#58af8c':'#78c993');
    if(i%2===0)for(let j=0;j<3;j++)leaves(x+j*.85,5.1+j%2*.4,-10,1,'#fff8db');
  }
  // Curb stones, gutter grates and paving seams give the lane human scale.
  for(let i=-12;i<=12;i++){
    solid(i%2?'#f2d7a5':'#ffe4bb',i*.70,.038,-.48,.68,.085,.17);
    solid('#a4a8a1',i*.9,.012,2.9,.025,.013,1.2);
    if(i%5===0)for(let j=0;j<4;j++)solid('#6c8784',i*.70+j*.065,.014,-.32,.035,.014,.145);
  }
  // Bunting on the facades.
  for(let i=0;i<28;i++) {
    const x=-5+i*.38,y=2.69+.1*Math.cos(x*1.8);
    solid('#f8efc9',x,y+.10,-2.16,.4,.025,.04);
    solid(['#fe673d','#ffe76a','#1396b9'][i%3],x,y,-2.15,.14,.18,.025,0,.12);
  }
  const baked=mergeGeometries(boxes); boxes.forEach(g=>g.dispose());unit.dispose();orb.dispose();
  const street=new THREE.Mesh(baked,painted);geometries.add(baked);street.receiveShadow=true;owned.add(street);
  const cube=new THREE.BoxGeometry(1,1,1);geometries.add(cube);
  function part(parent,color,w,h,d,x,y,z) {
    const mat=new THREE.MeshStandardMaterial({color});materials.add(mat);
    const m=new THREE.Mesh(cube,mat);m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
  }
  function label(parent,text,bg,fg,w,h,x,y,z) {
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w);
    const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle=fg;ctx.lineWidth=6;ctx.strokeRect(10,10,492,canvas.height-20);
    ctx.fillStyle=fg;ctx.font='900 '+Math.round(canvas.height*.84)+'px "Gang Display",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,256,canvas.height*.5,465);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
    const mat=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});materials.add(mat);
    const plane=new THREE.PlaneGeometry(w,h);geometries.add(plane);const mesh=new THREE.Mesh(plane,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const desk=part(owned,'#df9560',1.29,.10,.75,-.18,.61,.68);
  const parcel=new THREE.Group();owned.add(parcel);parcel.position.set(-.18,.68,.68);
  part(parcel,'#d99046',.67,.22,.035,0,.11,.22);part(parcel,'#e8b16a',.67,.22,.035,0,.11,-.22);
  for(const side of [-1,1])part(parcel,'#cd914f',.035,.22,.45,.33*side,.11,0);
  const lids=[-1,1].map(side=>{const hinge=new THREE.Group();parcel.add(hinge);hinge.position.set(side*.33,.22,0);part(hinge,'#efbf7b',.33,.025,.46,-side*.165,0,0);return hinge;});
  label(parcel,'PAKET','#fff1c5','#3a4460',.26,.11,0,.11,.239);
  const plate=label(owned,'17','#193d61','#fff2a7',.48,.30,0,0,0);
  const carry=new THREE.Group();part(carry,'#d99954',.35,.23,.23,0,0,0);
  part(carry,'#ffdf88',.075,.236,.237,.04,0,0);label(carry,'PAKET','#fff8d9','#153950',.16,.075,-.06,.01,.119);
  function phone(){const p=new THREE.Group();part(p,'#24657b',.105,.187,.019,0,0,0);part(p,'#6ee8e6',.091,.155,.007,0,0,-.012);part(p,'#152d42',.032,.037,.005,-.027,.063,.013);return p;}
  const phones={demian:phone(),pasca:phone()}, poseGrip=createGripRig(THREE);
  function hand(model,side,obj,x,y,z) {
    const grip=model?.figure.userData.getGrip?.('hand'+side);if(!grip)return;
    if(obj.parent!==grip)grip.add(obj);
    const f=model.figure,p=f.position;
    poseGrip({model},{x:p.x,y:p.y,z:p.z,yaw:f.rotation.y,handTargets:{[side]:[p.x+x,y,p.z+z]}});
    obj.quaternion.copy(grip.getWorldQuaternion(new THREE.Quaternion()).invert());
  }
  return {pose(sample,actors) {
    const id=sample.shot.id,e=sample.elapsed, opening=id==='unbox', done=id==='delivered';
    desk.visible=parcel.visible=opening;plate.visible=opening||done;
    const lift=THREE.MathUtils.smoothstep(e,.65,1.45);
    lids.forEach((lid,i)=>lid.rotation.z=(i===0?1:-1)*2.4*THREE.MathUtils.smoothstep(e,.12,.74));
    if(opening){plate.position.set(-.18,.78+.39*lift,.67);plate.scale.setScalar(lift);}
    if(done){plate.position.set(.04,1.36,-.792);plate.scale.setScalar(1);}
    const demian=actors.get('demian');const pasca=actors.get('pasca');
    carry.visible=!opening&&!done;
    hand(demian,'L',carry,.18,1.05,.31);
    if(opening&&demian){
      const f=demian.figure,p=f.position;
      poseGrip({model:demian},{x:p.x,y:p.y,z:p.z,yaw:f.rotation.y,handTargets:{L:[-.42,.80+.36*lift,.66]}});
    }
    for(const [name,model] of [['demian',demian],['pasca',pasca]]) {
      const device=phones[name];device.visible=!opening&&!done;
      if(device.visible)hand(model,'R',device,-.18,1.34+.018*Math.sin(e*4),.32);
    }
  }};
}
