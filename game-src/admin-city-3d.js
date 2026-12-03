import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createCivicFacilities} from './civic-facilities-geometry.js';
import {createStoryHomes} from './citizen-story-homes-geometry.js';
import {createSubsidyNeighborhood} from './subsidy-neighborhood.js';
import {DEVELOPMENT_ROADS} from './jakartawa-layout.js';
import {estateStreets} from './housing-streets.js';
import {roadFootprint,streetSurface,streetPatches,gravelFootprints} from './street-junctions.js';

// A level drafting plane keeps the drag coordinates identical to the site plan.
export function mountCity3D(canvas,editor,select){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-100,100,100,-100,.5,10000);
  scene.background=new THREE.Color('#cee1df');
  scene.add(new THREE.HemisphereLight(0xfff7df,0xa0ad98,2.3));
  const sun=new THREE.DirectionalLight(0xfff4d8,2);sun.position.set(-130,260,120);scene.add(sun);
  const controls=new OrbitControls(camera,canvas);
  controls.maxPolarAngle=Math.PI*.46;controls.screenSpacePanning=false;
  controls.minZoom=.03;controls.maxZoom=70;
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),floor=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const models=new Map(),abort=new AbortController();
  let draft=null,drag=null,outline=null,layer=null,releases=[],span=180,signature='',hasFit=false;
  const render=()=>renderer.render(scene,camera);
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);camera.left=-span*w/h;camera.right=-camera.left;
    camera.top=span;camera.bottom=-span;camera.updateProjectionMatrix();render();
  }
  function frame(x,z,range){
    controls.target.set(x,0,z);camera.position.set(x,720,z+575);camera.zoom=1;
    span=range;controls.update();resize();
  }
  function fit(){
    const bounds=new THREE.Box2();
    for(const {item} of models.values())for(const sign of [-1,1])bounds.expandByPoint(new THREE.Vector2(item.x+sign*item.width/2,item.z+sign*item.depth/2));
    if(bounds.isEmpty())return;
    const mid=bounds.getCenter(new THREE.Vector2()),size=bounds.getSize(new THREE.Vector2());
    frame(mid.x,mid.y,Math.max(45,Math.hypot(size.x,size.y)*.54*Math.max(1,canvas.clientHeight/Math.max(1,canvas.clientWidth))));
  }
  function focus(id){
    const model=models.get(id);if(model)frame(model.node.position.x,model.node.position.z,Math.max(22,model.item.width,model.item.depth));
  }
  function removeOutline(){
    if(!outline)return;outline.removeFromParent();outline.geometry.dispose();outline.material.dispose();outline=null;
  }
  function position(model,target){
    model.node.position.x=target.x;model.node.position.z=target.z;model.node.rotation.y=target.front===-1?Math.PI:0;
  }
  function preview(next){
    if(draft&&draft.id!==next?.id){const old=models.get(draft.id);if(old)position(old,old.item);removeOutline();}
    draft=next;
    const model=next&&models.get(next.id);
    if(model){
      position(model,next);
      if(!outline){outline=new THREE.BoxHelper(model.node,0xffa11b);scene.add(outline);}
      outline.update();
    }
    render();
  }
  function clear(){
    removeOutline();models.clear();drag=null;
    for(const release of releases)release();releases=[];
    layer?.removeFromParent();
  }
  function setAssets(items){
    const key=JSON.stringify(items);if(key===signature)return;
    clear();signature=key;layer=new THREE.Group();scene.add(layer);
    const resources={geometries:new Set(),materials:new Set(),textures:new Set()};
    releases.push(()=>Object.values(resources).forEach(set=>set.forEach(r=>r.dispose())));
    function mesh(geometry,color){
      const material=new THREE.MeshStandardMaterial({color});resources.materials.add(material);resources.geometries.add(geometry);
      const object=new THREE.Mesh(geometry,material);layer.add(object);return object;
    }
    const ground=mesh(new THREE.PlaneGeometry(9000,9000),'#9db480');ground.rotation.x=-Math.PI/2;ground.position.y=-.16;
    const roads=items.some(i=>i.category||i.id==='taman-griya')?DEVELOPMENT_ROADS:[];
    const civic=createCivicFacilities({parent:layer,...resources,facilities:items.filter(i=>i.category&&i.id!=='taman-griya'),roads,park:items.find(i=>i.id==='taman-griya'),heightAt:()=>0,urban:true});
    civic.apply(Object.fromEntries(items.map(i=>[i.id,1])));releases.push(()=>civic.dispose());
    mesh(streetSurface(gravelFootprints,()=>0,.035),'#bca987');
    const exclusions=[...gravelFootprints,...roads.map(roadFootprint)],lanes=[];
    for(const lane of estateStreets(items.filter(i=>i.status==='housing'))){
      const footprint=roadFootprint(lane);lanes.push(...streetPatches(footprint,exclusions));exclusions.push(footprint);
    }
    if(lanes.length)mesh(streetSurface(lanes,()=>0,.055),'#62686a');
    for(const item of items){
      let node=civic.buildings.get(item.id)?.root;
      if(item.id==='taman-griya')node=civic.root.getObjectByName(item.id);
      if(!node&&['housing','reserved'].includes(item.status)){
        node=new THREE.Group();layer.add(node);
        const local={...item,name:item.residentName||item.name,x:0,z:0,front:1};
        if(item.status==='reserved'){
          const house=createStoryHomes({scene:node,homes:[local],roads:[],nameplates:false});releases.push(()=>house.dispose());
        }else{
          const house=createSubsidyNeighborhood(node,{showStreets:false});house.setPlots([local]);house.update(0,0,true);releases.push(()=>house.dispose());
        }
      }
      if(!node){
        const height=item.status==='foundation'?.55:3;
        node=mesh(new THREE.BoxGeometry(item.width,height,item.depth),'#ab9a81');node.position.y=height/2;
      }
      const model={item,node};position(model,item);models.set(item.id,model);
      if(item.editable)node.userData.plannerAsset=item.id;
    }
    if(!hasFit){fit();hasFit=true;}preview(draft);
  }
  function point(event){
    const rect=canvas.getBoundingClientRect();ndc.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(floor,new THREE.Vector3());
  }
  function down(e){
    if(e.button!==0||!e.isPrimary||editor.saving)return;
    const p=point(e);if(!p)return;
    if(editor.picking){e.stopImmediatePropagation();editor.put(p.x,p.z);return;}
    let hit=ray.intersectObjects([...models.values()].filter(m=>m.item.editable).map(m=>m.node),true)[0]?.object;
    while(hit&&!hit.userData.plannerAsset)hit=hit.parent;
    if(!hit)return;
    const model=models.get(hit.userData.plannerAsset);
    if(editor.id!==model.item.id)select(model.item);
    if(editor.id!==model.item.id)return;
    e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);
    drag={pointer:e.pointerId,dx:model.node.position.x-p.x,dz:model.node.position.z-p.z};
  }
  function move(e){
    if(!drag||drag.pointer!==e.pointerId)return;
    const p=point(e);if(p)editor.put(p.x+drag.dx,p.z+drag.dz);
  }
  const end=e=>{if(drag?.pointer===e.pointerId){drag=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}};
  canvas.addEventListener('pointerdown',down,{capture:true,signal:abort.signal});
  for(const [event,fn] of [['pointermove',move],['pointerup',end],['pointercancel',end]])canvas.addEventListener(event,fn,{signal:abort.signal});
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  controls.addEventListener('change',render);
  return {setAssets,preview,fit,focus,zoom(f){camera.zoom=THREE.MathUtils.clamp(camera.zoom/f,controls.minZoom,controls.maxZoom);camera.updateProjectionMatrix();render();},
    dispose(){abort.abort();observer.disconnect();controls.dispose();clear();renderer.dispose();renderer.forceContextLoss();}};
}
