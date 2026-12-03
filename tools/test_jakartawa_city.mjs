import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CIVIC_FACILITIES,DEVELOPMENT_ROADS,HOUSING_PARK,civicDoor} from '../game-src/jakartawa-layout.js';
import {createCivicFacilities} from '../game-src/civic-facilities-geometry.js';
import {createSubsidyNeighborhood} from '../game-src/subsidy-neighborhood.js';
import {createPublicRoomGeometry} from '../game-src/citizen-home-geometry.js';
import {publicTerrainHeight,moveWorldPosition} from '../game-src/republic-world-layout.js';
import {createCityWildlife} from '../game-src/city-wildlife.js';

const scene=new THREE.Scene(),resources={geometries:new Set(),materials:new Set(),textures:new Set()};
const city=createCivicFacilities({parent:scene,...resources,facilities:CIVIC_FACILITIES,roads:DEVELOPMENT_ROADS,park:HOUSING_PARK,heightAt:publicTerrainHeight,urban:true});
assert.equal(city.buildings.size,23);assert.ok(city.root.getObjectByName('KursiAyunan'));
city.apply(Object.fromEntries(CIVIC_FACILITIES.map(f=>[f.id,1])));
for(const [i,f] of CIVIC_FACILITIES.entries()){
  const b=city.buildings.get(f.id),door=civicDoor(f);
  assert.ok(b.steps.every(s=>s.obj.visible),f.name);
  assert.ok(b.base>=publicTerrainHeight(f.x,f.z));
  assert.ok((door.z-f.z)*f.front>0&&Math.abs(door.z-f.z)<f.depth/2+2);
  assert.ok(b.root.getObjectByName('JalurKeJalan'),f.id+' frontage must reach a street');
  const facade=b.root.getObjectByName('Entrance');if(facade)assert.ok((facade.getWorldPosition(new THREE.Vector3()).z-f.z)*f.front>0);
  for(const other of CIVIC_FACILITIES.slice(i+1)){
    assert.ok(Math.abs(f.x-other.x)>(f.width+other.width)/2 || Math.abs(f.z-other.z)>(f.depth+other.depth)/2,'Overlapping parcels '+f.id+'/'+other.id);
    if(f.category==='worship'&&other.category==='worship')assert.ok(Math.hypot(f.x-other.x,f.z-other.z)>69);
  }
  const room=createPublicRoomGeometry({scene,facility:f});
  assert.ok(room.root.getObjectByName('KesetPintu'));
  assert.ok(!room.obstacles.some(([a,b,c,d])=>a<0&&b>0&&c<4.4&&d>4.4),'Blocked interior entry '+f.id);
  room.dispose();
}
assert.ok(city.root.getObjectByName('DistrictRoad').material.map.isDataTexture);
assert.ok(city.nearOccluders(-18,190).length<city.occluders.length);
for(const resource of Object.values(resources))for(const item of resource)item.dispose();
city.dispose();
const houses=createSubsidyNeighborhood(scene);
houses.setPlots([{x:26,z:70,number:1},{x:26,z:86,number:17}]);houses.update(26,75);
const path=moveWorldPosition({x:20,y:.08,z:75},{x:6,z:0},{colliders:houses.colliders,surfaces:houses.surfaces});
assert.ok(Math.abs(path.x-26)<.01,'Adjacent occupied houses must leave the address corridor accessible');
houses.dispose();
const fauna=createCityWildlife(scene,publicTerrainHeight);
for(const type of ['cat','chicken','duck','bird']){
  const animal=scene.getObjectByName(type);assert.ok(animal);
  const home=type==='duck'?{x:-144,z:73}:type==='chicken'?{x:18,z:76}:{x:8,z:5};
  fauna.update(1000,home);const pos=animal.position.clone();fauna.update(2000,home);
  assert.ok(animal.visible&&animal.position.distanceTo(pos)>.03);
  if(type==='bird')assert.ok(animal.position.y>3);
}
fauna.dispose();
console.log('PASS Jakartawa: 23 distinct parcels and visitor rooms, worship distribution, clear entries, surface textures, connected RS terraces, four moving animal species.');

// Crossroads retain one top face per point, including where gravel crosses diagonally.
const {roadFootprint,streetPatches,streetSurface}=await import('../game-src/street-junctions.js');
const mainRoad=roadFootprint({from:[-10,0],to:[10,0],width:4});
const crossing=roadFootprint({from:[0,-10],to:[0,10],width:3});
function surfaceArea(patches){
  return patches.reduce((sum,poly)=>sum+Math.abs(poly.reduce((v,p,i)=>{
    const q=poly[(i+1)%poly.length];return v+p[0]*q[1]-q[0]*p[1];
  },0))/2,0);
}
const mainPatches=streetPatches(mainRoad,[crossing]);
assert.equal(surfaceArea(mainPatches),68);
assert.equal(surfaceArea(streetPatches(mainRoad,[mainRoad])),0);
const diagonal=roadFootprint({from:[-8,-8],to:[8,8],width:2});
assert.ok(Math.abs(surfaceArea(streetPatches(mainRoad,[diagonal]))-(80-8*Math.SQRT2))<1e-7);
const top=streetSurface(mainPatches,()=>0,.065);
assert.ok([...top.attributes.normal.array].filter((_,i)=>i%3===1).every(n=>n>.99));
top.dispose();
console.log('PASS surfaces and upward normals at asphalt, gravel and diagonal crossings.');

// Check parcel clearance and connectivity across the civic district, both
// neighbourhoods and the first estate expansion using actual server addresses.
const {execFileSync}=await import('node:child_process');
const {publicStoryHomes,PUBLIC_STORY_ROADS}=await import('../game-src/citizen-story-homes.js');
const {estateStreets}=await import('../game-src/housing-streets.js');
const {CAPITAL_LAYOUT}=await import('../game-src/republic-world-layout.js');
const plots=JSON.parse(execFileSync('php',['-r',"define('BASEPATH',1);require 'application/helpers/citizen_starter_helper.php';echo json_encode(array_map('citizen_subsidy_plot',range(1,130)));"]));
const residential=[...publicStoryHomes(),...plots.map(p=>({...p,id:'RS-'+p.number,width:24,depth:24}))];
const cabinet=CIVIC_FACILITIES.filter(f=>['kantor','dpr','istana'].includes(f.id));
assert.ok(cabinet.every(f=>f.front===1&&residential.every(h=>h.z>f.z+f.depth/2)));
const civicParcels=[...CIVIC_FACILITIES,HOUSING_PARK];
const roads=[...DEVELOPMENT_ROADS,...PUBLIC_STORY_ROADS,...estateStreets(plots),...CAPITAL_LAYOUT.roads];
function roadBounds(r){
  const halfX=r.from[0]===r.to[0]?r.width/2:0,halfZ=r.from[1]===r.to[1]?r.width/2:0;
  return [Math.min(r.from[0],r.to[0])-halfX,Math.max(r.from[0],r.to[0])+halfX,
    Math.min(r.from[1],r.to[1])-halfZ,Math.max(r.from[1],r.to[1])+halfZ];
}
const bounds=roads.map(roadBounds);
const touches=(a,b)=>a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2];
for(const f of civicParcels){
  const area=[f.x-f.width/2,f.x+f.width/2,f.z-f.depth/2,f.z+f.depth/2];
  assert.ok(bounds.every(b=>!touches(b,area)),f.id+' intersects a road');
  for(const h of residential){
    assert.ok(Math.abs(f.x-h.x)>(f.width+h.width)/2||Math.abs(f.z-h.z)>(f.depth+h.depth)/2,f.id+' overlaps '+h.id);
  }
}
const reached=new Set([0]),queue=[0];
while(queue.length){
  const current=queue.pop();
  bounds.forEach((rect,i)=>{if(!reached.has(i)&&touches(rect,bounds[current])){reached.add(i);queue.push(i);}});
}
assert.equal(reached.size,roads.length,'Every street must reach the government boulevard');
console.log('PASS north/south zoning, frontage, land clearance and connected roads across 48 Perintis and 130 RS addresses.');
