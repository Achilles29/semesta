import {houseEntry,estateStreets} from '../game-src/housing-streets.js';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import * as THREE from 'three';
import {cityService,serviceOpen} from '../game-src/city-services.js';
import {syncRepublicClock,currentRepublicLight} from '../game-src/republic-clock.js';
import {createCityLighting} from '../game-src/city-lighting.js';
import {createSubsidyNeighborhood} from '../game-src/subsidy-neighborhood.js';
import {moveWorldPosition} from '../game-src/republic-world-layout.js';
import {sitePlanSvg} from '../game-src/republic-map.js';
import {catalog,presets} from '../game-src/avatar-v15-config.js';
import {createHumanModel,disposeAvatar} from '../game-src/avatar-runtime.js';
import {createCitizenActivityPose} from '../game-src/citizen-activity-pose.js';
import {loadTestAvatars} from './avatar_v15_test_asset.mjs';

const clock=iso=>{assert.ok(syncRepublicClock(iso,{},0));return currentRepublicLight(0);};
const at=local=>clock(local+'+07:00');
const office=cityService('kantor'),market=cityService('pasar');
assert.equal(serviceOpen(office,at('2026-11-27T07:59')),false);
assert.equal(serviceOpen(office,at('2026-11-27T08:00')),true);
assert.equal(serviceOpen(office,at('2026-11-27T17:00')),false);
assert.equal(serviceOpen(office,at('2026-11-28T09:00')),false);
assert.equal(serviceOpen(market,at('2026-11-29T05:00')),true);
assert.equal(serviceOpen(market,at('2026-11-29T15:00')),false);
assert.equal(serviceOpen(cityService('rumah-sakit'),at('2026-11-29T00:00')),true);
for(const id of ['istana','dpr','kantor','hunian','agro','pasar','sembako','gudang','bengkel','apotek','rumah-sakit','polisi','damkar','kodim','sekolah','stadion','koplak','sppg']){
  const service=cityService(id);
  assert.ok(service.name&&service.role&&service.reply&&presets.some(p=>p.id===service.preset),id);
}

const scene=new THREE.Scene(),geometries=new Set(),materials=new Set();
const lighting=createCityLighting({root:scene,roads:[],park:null,heightAt:()=>0,geometries,materials});
const bulbs=()=>scene.getObjectByName('Lentera');
const initial=bulbs().count;
lighting.setHousing([{x:26,z:68}]);assert.equal(bulbs().count,initial+1);
lighting.update(at('2026-11-27T03:00').day,{x:34,z:75});
assert.ok(bulbs().material.emissiveIntensity>0&&scene.getObjectsByProperty('isPointLight',true).some(l=>l.intensity>0));
lighting.update(at('2026-11-27T12:00').day,{x:34,z:75});
assert.equal(bulbs().material.emissiveIntensity,0);
assert.ok(scene.getObjectsByProperty('isPointLight',true).every(l=>l.intensity===0));
lighting.dispose();for(const item of [...materials,...geometries])item.dispose();

const plots=JSON.parse(execFileSync('php',['-r',"define('BASEPATH',1);require 'application/helpers/citizen_starter_helper.php';echo json_encode(array_map('citizen_subsidy_plot',range(1,130)));"],{encoding:'utf8'}));
const neighborhood=createSubsidyNeighborhood(scene);neighborhood.setPlots(plots);
const map=sitePlanSvg({starterPlots:plots});
for(const p of plots){
  assert.ok(map.includes('data-location="subsidy-'+p.number+'"'));
  for(const neighbor of plots.slice(p.number))assert.ok(Math.max(Math.abs(p.x-neighbor.x),Math.abs(p.z-neighbor.z))>=24);
  if(p.number>128)continue;
  neighborhood.update(p.x,p.z);
  let atDoor=houseEntry(p);
  const paired=plots[(p.number-1)^1]; // the same column in the opposite row
  if(paired){assert.equal(p.front,-paired.front);assert.equal(p.z+12*p.front,paired.z+12*paired.front);}
  assert.ok(estateStreets(plots).some(r=>r.from[1]===p.z+12*p.front&&r.from[0]<=p.x&&r.to[0]>=p.x));
  for(let i=0;i<12;i++)atDoor=moveWorldPosition(atDoor,{x:0,z:.5*p.front},neighborhood);
  assert.ok((atDoor.z-p.z)*p.front>=10.9,'Porch exit obstructed at '+p.number);
}
neighborhood.dispose();

await loadTestAvatars();
const v=()=>new THREE.Vector3();
for(const profile of catalog.profiles){
  const actor=createHumanModel(THREE,{avatarConfig:{profileId:profile.id}});
  const pose=createCitizenActivityPose(actor),at=new THREE.Vector3(3,.9,1);
  pose.apply('rest',at,0);const head=actor.head.getWorldPosition(v());
  assert.ok(Math.abs(head.z-at.z)<.01&&Math.abs(head.y-at.y)<.01,profile.id+' pillow');
  pose.apply('read',v(),0);
  assert.ok(Math.abs(actor.figure.getObjectByName('thighL').getWorldPosition(v()).y-.64)<.01,profile.id+' chair');
  for(const yaw of [0,Math.PI/2]){
    const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const feet=['footL','footR'].map(name=>actor.figure.getObjectByName(name));
    const samples=[0,Math.PI/2,Math.PI,3*Math.PI/2].map(angle=>{
      pose.apply('ride',v(),yaw,angle);return feet.map(foot=>foot.getWorldPosition(v()));
    });
    for(const [i,sign] of [[0,1],[1,-1]]){
      const [front,bottom,back,top]=samples.map(pair=>pair[i]);
      assert.ok(sign*(front.dot(forward)-back.dot(forward))>.15,profile.id+' fore/aft pedal travel');
      assert.ok(sign*(top.y-bottom.y)>.15,profile.id+' forward pedal must descend');
    }
  }
  pose.restore();assert.ok(Math.abs(actor.figure.rotation.x)<.001);
  disposeAvatar(actor);
}
console.log('PASS daily life: WIB service boundaries and attendants, street lighting at night and noon, stable parcel clearance and map coverage, pillow/chair/pedalling across V15 profiles.');
