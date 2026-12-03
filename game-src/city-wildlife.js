import * as THREE from 'three';

// Short loops stay on the verge, courtyard or pond bank where each animal lives.
const routes=[
  ['cat',10,5,2],['chicken',18,76,2.6],['chicken',21,76,1.4],['cat',37,4,1.4],
  ['duck',-144,73,3],['duck',-141,73,2.3],['bird',5,8,12],['bird',54,186,11],
  ['cat',64,261,2.5],['chicken',-18,366,2.4],['duck',-151,78,2],['bird',-70,280,9],
];
export function createCityWildlife(scene,heightAt){
  const root=new THREE.Group();scene.add(root);
  const sphere=new THREE.SphereGeometry(1,10,8),cone=new THREE.ConeGeometry(1,1,6),materials=new Map();
  function part(parent,color,x,y,z,sx,sy,sz,shape=sphere){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}));
    const mesh=new THREE.Mesh(shape,materials.get(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
  }
  const animals=routes.map(([type,x,z,r],i)=>{
    const group=new THREE.Group();group.name=type;root.add(group);const wings=[],legs=[];
    if(type==='cat'){
      part(group,'#b5784b',0,.3,0,.15,.2,.37);part(group,'#cb9162',0,.5,.25,.18,.18,.17);
      for(const s of [-1,1])part(group,'#925c3f',s*.11,.69,.25,.075,.16,.075,cone);
      part(group,'#b5784b',0,.48,-.39,.052,.25,.057).rotation.x=-.4;
      for(const s of [-1,1])for(const t of [-1,1])legs.push(part(group,'#996b4c',s*.09,.14,t*.21,.051,.16,.052));
    }else{
      const bird=type==='bird',duck=type==='duck',body=bird?'#566f83':duck?'#d6c5a3':'#f3deb4';
      part(group,body,0,.28,0,.2,.18,.29);
      part(group,duck?'#517b64':body,0,.49,.17,.14,.15,.14);
      part(group,'#e0a442',0,.46,.34,.085,.055,.13);
      if(type==='chicken'){
        part(group,'#b64d40',0,.66,.15,.066,.09,.09);
        part(group,'#866649',0,.43,-.25,.09,.18,.12).rotation.x=-.6;
      }
      for(const s of [-1,1]){
        wings.push(part(group,body,s*.19,.34,-.02,bird?.38:.105,.055,.2));
        legs.push(part(group,'#b98848',s*.09,.105,0,.033,.105,.04));
      }
    }
    return {group,wings,legs,type,x,z,r,i};
  });
  return {update(now,position){
    const t=now*.001;
    for(const {group,wings,legs,type,x,z,r,i} of animals){
      group.visible=Math.hypot(x-position.x,z-position.z)<85;if(!group.visible)continue;
      const flying=type==='bird',a=t*(flying?.37:.27)+i*1.7,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r*.52;
      group.position.set(px,heightAt(px,pz)+(flying?5+Math.sin(a*2)*1.2:.085),pz);
      group.rotation.y=Math.atan2(Math.cos(a),-Math.sin(a)*.52);
      legs.forEach((leg,j)=>leg.rotation.x=Math.sin(t*5+i+j*Math.PI)*.38);
      if(flying)wings.forEach((wing,j)=>wing.rotation.z=Math.sin(t*8+i)*(j?1:-1)*.65);
    }
  },dispose(){root.removeFromParent();sphere.dispose();cone.dispose();for(const m of materials.values())m.dispose();}};
}
