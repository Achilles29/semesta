import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {waypointBearing} from '../game-src/republic-bearings.js';
import {mapLocation} from '../game-src/republic-map.js';
import {createCitizenRoomGeometry} from '../game-src/citizen-home-geometry.js';

const camera=new PerspectiveCamera();
for(const pitch of [.34,1.545])for(const yaw of [0,.4,Math.PI/2,Math.PI,-Math.PI/2]){
  camera.position.set(10*Math.sin(yaw)*Math.cos(pitch),10*Math.sin(pitch),10*Math.cos(yaw)*Math.cos(pitch));
  camera.lookAt(0,0,0);camera.updateMatrixWorld();
  const heading=Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]);
  for(const [x,z] of [[0,-1],[1,0],[0,1],[-1,0],[.63,.71]]){
    const screen=new Vector3(x,0,z).applyMatrix4(camera.matrixWorldInverse);
    const angle=waypointBearing({x:0,z:0},{x,z},heading);
    const length=Math.hypot(x,z);
    assert.ok(Math.abs(Math.sin(angle)-screen.x/length)<1e-7);
    assert.ok(Math.abs(Math.cos(angle)-screen.y/Math.sin(pitch)/length)<1e-7);
  }
}
const placement={hunian:{x:130,z:50,front:-1}};
assert.deepEqual(mapLocation('jakarta','flat-201','after-day2',[],[],placement).entry,mapLocation('jakarta','facility-hunian','after-day2',[],[],placement).entry);
const flat=createCitizenRoomGeometry({kind:'apartment',unit:201});
assert.ok(flat.root.getObjectByName('BalconyRail'));assert.ok(flat.root.getObjectByName('Sign_JR-201'));flat.dispose();
console.log('PASS camera bearings, relocated apartment entrance and furnished JR balcony.');
