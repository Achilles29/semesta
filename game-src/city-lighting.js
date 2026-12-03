import * as THREE from 'three';
import {CAPITAL_LAYOUT} from './republic-world-layout.js';

export function createCityLighting({root,roads,park,cityPark,heightAt,geometries,materials}){
  const lamps=new THREE.Group();lamps.name='PeneranganJakartawa';root.add(lamps);
  const fixed=[];
  function add(x,z,h){fixed.push({x,z,h});}
  for(const road of [...CAPITAL_LAYOUT.roads,...roads]){
    const [x,z]=road.from,dx=road.to[0]-x,dz=road.to[1]-z,len=Math.hypot(dx,dz);
    if(len<12)continue;
    const offset=road.width/2+.85;
    for(let d=Math.min(16,len/2);d<len-4;d+=28)add(x+(dx*d+dz*offset)/len,z+(dz*d-dx*offset)/len,4.4);
  }
  for(const garden of [park,cityPark].filter(Boolean)){
    for(const side of [-1,1])for(const end of [-1,1])add(garden.x+side*(garden.width/2-2),garden.z+end*(garden.depth/2-2),2.45);
  }
  const pole=new THREE.CylinderGeometry(.095,.13,1,8),globe=new THREE.SphereGeometry(1,10,8);
  const steel=new THREE.MeshStandardMaterial({color:0x40615c,roughness:.7});
  const glass=new THREE.MeshStandardMaterial({color:0xffe0a7,emissive:0xffc269,emissiveIntensity:0});
  geometries.add(pole);geometries.add(globe);materials.add(steel);materials.add(glass);
  // All lanterns glow. The nearest three illuminate people, paths and façades.
  const lights=Array.from({length:3},()=>{const light=new THREE.PointLight(0xffce87,0,16,2);lamps.add(light);return light;});
  let posts,bulbs,positions=[],signature=null,lastX=Infinity,lastZ=Infinity;
  function setHousing(plots){
    const key=plots.map(p=>p.x+','+p.z+','+p.front).join(';');if(key===signature)return;
    signature=key;lastX=Infinity;
    for(const mesh of [posts,bulbs])if(mesh){mesh.removeFromParent();mesh.dispose();}
    positions=[...fixed,...plots.map(p=>({x:p.x+8,z:p.z+8*(p.front===-1?-1:1),h:3.3}))].map(p=>({...p,base:heightAt(p.x,p.z)}));
    posts=new THREE.InstancedMesh(pole,steel,positions.length);posts.name='Tiang lampu';
    bulbs=new THREE.InstancedMesh(globe,glass,positions.length);bulbs.name='Lentera';
    const t=new THREE.Object3D();
    positions.forEach(({x,z,h,base},i)=>{
      t.scale.set(1,h,1);t.position.set(x,base+h/2,z);t.updateMatrix();posts.setMatrixAt(i,t.matrix);
      t.scale.set(.28,.25,.28);t.position.y=base+h;t.updateMatrix();bulbs.setMatrixAt(i,t.matrix);
    });
    lamps.add(posts,bulbs);
  }
  function update(day,{x,z}){
    const strength=Math.min(1,Math.max(0,(.8-day)/.65));
    glass.emissiveIntensity=strength*3;
    if(strength&&Math.hypot(lastX-x,lastZ-z)>1.5){
      const nearby=positions.filter(p=>Math.abs(p.x-x)<23&&Math.abs(p.z-z)<23);
      nearby.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
      lights.forEach((light,i)=>{const p=nearby[i];light.userData.near=!!p;if(p)light.position.set(p.x,p.base+p.h-.12,p.z);});
      lastX=x;lastZ=z;
    }
    for(const light of lights)light.intensity=light.userData.near?strength*45:0;
  }
  setHousing([]);
  return {setHousing,update,dispose(){posts.dispose();bulbs.dispose();lamps.removeFromParent();}};
}
