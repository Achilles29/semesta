import {gravelFootprints,roadFootprint,streetPatches,streetSurface} from './street-junctions.js';
import {DEVELOPMENT_ROADS} from './jakartawa-layout.js';
import {frontOf,estateStreets} from './housing-streets.js';
import * as THREE from 'three';
import {publicTerrainHeight as terrainHeight} from './republic-world-layout.js';

// Public exteriors only. The server supplies occupied parcels and the private
// doorway separately. Keep only the blocks around the camera on the GPU.
const blockSize=64;
const block=(x,z)=>Math.floor(x/blockSize)+','+Math.floor(z/blockSize);
function addressSigns(plots) {
  if(!plots.length)return null;
  const canvas=globalThis.document?.createElement('canvas'),ctx=canvas?.getContext('2d');
  if(!ctx)return null;
  const columns=Math.min(8,plots.length),rows=Math.ceil(plots.length/columns);
  canvas.width=columns*160;canvas.height=rows*40;
  ctx.fillStyle='#284c45';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.font='bold 19px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff4d8';
  const vertices=[],uv=[],indices=[];
  plots.forEach(({number,username,x,y,z,front,sign},i)=>{
    const col=i%columns,row=Math.floor(i/columns);
    ctx.fillStyle=sign?(sign.endsWith('-biru')?'#214e81':'#21644b'):'#284c45';
    ctx.fillRect(col*160,row*40,160,40);
    ctx.fillStyle='#fff4d8';
    if(sign)ctx.fillText(sign.startsWith('surya')?'☀':'❧',col*160+13,row*40+30,21);
    ctx.fillText('@'+username,col*160+80,row*40+11,154);
    ctx.fillText('RS-'+String(number).padStart(8,'0'),col*160+80,row*40+30,150);
    vertices.push(x-front*1.25,y,z,x+front*1.25,y,z,x+front*1.25,y+.62,z,x-front*1.25,y+.62,z);
    const left=col/columns,right=(col+1)/columns,top=1-row/rows,bottom=1-(row+1)/rows;
    uv.push(left,bottom,right,bottom,right,top,left,top);
    const n=i*4;indices.push(n,n+1,n+2,n,n+2,n+3);
  });
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:texture}));
}
export function createSubsidyNeighborhood(scene,{showStreets=true}={}) {
  const root=new THREE.Group();root.name='Griya Republik';scene.add(root);
  const cube=new THREE.BoxGeometry(1,1,1);
  const shape=new THREE.Shape();shape.moveTo(-3.6,0);shape.lineTo(3.6,0);shape.lineTo(0,1.65);shape.closePath();
  const roof=new THREE.ExtrudeGeometry(shape,{depth:6.7,bevelEnabled:false});roof.translate(0,0,-3.35);
  const materials=new Map(),cells=new Map(),colliders=[],surfaces=[],occluders=[];
  const streetMaterial=new THREE.MeshStandardMaterial({color:'#666d70',roughness:.95});
  let pavement=null;
  let signature='',lastCell=null,signs=null,streets=[];
  function setPlots(plots,civicRoads=DEVELOPMENT_ROADS) {
    const next=civicRoads.length+'|'+plots.map(p=>[p.number,p.username,p.x,p.z,p.front,p.sign,p.awning].join(':')).join(',');
    if(next===signature)return false;
    signature=next;lastCell=null;cells.clear();streets=showStreets?estateStreets(plots):[];
    if(pavement){pavement.removeFromParent();pavement.geometry.dispose();pavement=null;}
    const exclusions=[...gravelFootprints,...civicRoads.map(roadFootprint)],patches=[];
    for(const road of streets){
      const footprint=roadFootprint(road);
      patches.push(...streetPatches(footprint,exclusions));exclusions.push(footprint);
    }
    if(patches.length){pavement=new THREE.Mesh(streetSurface(patches,terrainHeight,.055),streetMaterial);pavement.name='Jalan Griya';pavement.receiveShadow=true;root.add(pavement);}
    for(const plot of plots){
      const key=block(plot.x,plot.z);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(plot);
    }
    return true;
  }
  function nearby(x,z,radius){
    const found=[];
    for(let i=Math.floor((x-radius)/blockSize);i<=Math.floor((x+radius)/blockSize);i++)
      for(let j=Math.floor((z-radius)/blockSize);j<=Math.floor((z+radius)/blockSize);j++)
        for(const p of cells.get(i+','+j)||[])found.push(p);
    return found;
  }
  function reserved(x,z){return streets.some(r=>x>=r.from[0]-r.width/2&&x<=r.to[0]+r.width/2&&z>=r.from[1]-r.width/2&&z<=r.to[1]+r.width/2)||nearby(x,z,18).some(p=>Math.abs(p.x-x)<=12&&z>=p.z-12&&z<=p.z+12);}
  function clear(){
    if(signs){signs.removeFromParent();signs.geometry.dispose();signs.material.map.dispose();signs.material.dispose();signs=null;}
    for(const mesh of [...root.children]){if(mesh===pavement)continue;mesh.removeFromParent();mesh.dispose();}
    colliders.length=surfaces.length=occluders.length=0;
  }
  function update(x,z,wide=false) {
    const key=wide?'overview':block(x,z);if(key===lastCell)return;
    lastCell=key;clear();
    const addresses=[],batches=new Map(),transform=new THREE.Object3D();
    function add(color,px,y,pz,w,h,d,geometry=cube) {
      const id=color+geometry.uuid;
      if(!batches.has(id))batches.set(id,{color,geometry,matrices:[]});
      transform.position.set(px,y,pz);transform.scale.set(w,h,d);transform.updateMatrix();
      batches.get(id).matrices.push(transform.matrix.clone());
    }
    const visible=wide?[...cells.values()].flat():nearby(x,z,120);
    for(const p of visible){
      const {x:cx,z:cz}=p,front=frontOf(p),zAt=d=>cz+front*d;
      const grade=[-5,0,5].flatMap(dx=>[-10,-3,4,5.8].map(dz=>terrainHeight(cx+dx,zAt(dz))));
      const base=Math.max(...grade)+.08, bottom=Math.min(...grade)-.18;
      // A continuous walking lane and a small path leave the side yard for extensions.
      add('#cebea3',cx,base-.045,zAt(7.4),2.4,.09,4);
      addresses.push({number:p.number,username:p.username||'',sign:p.sign,front,x:cx,y:base+2.35,z:zAt(4.12)});
      add('#b4a28a',cx,(base+bottom)/2,zAt(-3),10,base-bottom,14);
      add('#f3dfb9',cx,base+1.55,zAt(-3),10,3.1,14);
      add(['#a8553e','#447875','#936939'][p.number%3],cx,base+3.1,zAt(-3),1.45,1.15,2.16,roof);
      add('#785239',cx,base+1.13,zAt(4),1.28,2.26,.14);
      for(const side of [-1,1]){
        add('#427276',cx+side*3,base+1.75,zAt(4),1.3,1.05,.15);
        add('#f9edd3',cx+side*3,base+1.75,zAt(4.09),.08,1.05,.06);
      }
      if(p.awning){
        add('#447875',cx,base+3.05,zAt(5.6),7.2,.22,3.4);
        for(const side of [-1,1])add('#805836',cx+side*3.3,base+1.48,zAt(7.1),.17,3,.17);
      }
      // Level terrace and frontage, including parcels on sloping ground.
      add('#caba9c',cx,(base+bottom)/2,zAt(4.9),11.4,base-bottom,1.8);
      surfaces.push({minX:cx-5.7,maxX:cx+5.7,minZ:Math.min(zAt(4),zAt(5.8)),maxZ:Math.max(zAt(4),zAt(5.8)),y:base});
      colliders.push({minX:cx-5,maxX:cx+5,minZ:Math.min(zAt(-10),zAt(4)),maxZ:Math.max(zAt(-10),zAt(4)),minY:bottom,maxY:base+4.75});
    }
    signs=wide?null:addressSigns(addresses);if(signs)root.add(signs);
    for(const {geometry,color,matrices} of batches.values()){
      if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.9}));
      const mesh=new THREE.InstancedMesh(geometry,materials.get(color),matrices.length);
      matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();
      mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);occluders.push(mesh);
    }
  }
  function dispose(){clear();pavement?.geometry.dispose();streetMaterial.dispose();root.removeFromParent();cube.dispose();roof.dispose();for(const m of materials.values())m.dispose();}
  return {setPlots,update,reserved,colliders,surfaces,occluders,dispose};
}
