import {Vector3,PropertyBinding} from 'three';
import {poseLimb} from './republic-construction-pose.js';

// Targets below are in metres relative to the floor, seat or bicycle frame.
export function createCitizenActivityPose(actor){
  const figure=actor.figure;
  const joint=name=>figure.getObjectByName(PropertyBinding.sanitizeNodeName(name));
  const sides=['L','R'].map(side=>({
    sign:side==='L'?1:-1,
    arm:['upper_arm','forearm','hand'].map(n=>joint(n+'.'+side)),
    leg:['thigh','calf','foot'].map(n=>joint(n+'.'+side)),
  }));
  const bones=sides.flatMap(s=>[...s.arm.slice(0,2),...s.leg.slice(0,2)]).filter(Boolean);
  const rotations=bones.map(b=>b.quaternion.clone());
  let active=false;
  function restore(){
    if(!active)return;
    bones.forEach((b,i)=>b.quaternion.copy(rotations[i]));
    figure.rotation.x=0;active=false;
  }
  function solve(chain,target,pole){if(chain.every(Boolean))poseLimb(...chain,target,pole);}
  function apply(type,origin,yaw,t=0){
    restore();bones.forEach((b,i)=>rotations[i].copy(b.quaternion));active=true;
    figure.rotation.set(type==='rest'?-Math.PI/2:0,yaw,0,'YXZ');
    figure.position.copy(origin);figure.updateWorldMatrix(true,true);
    if(type==='rest'){
      // Place the head on the pillow for each avatar's actual stature.
      const head=actor.head?.getWorldPosition(new Vector3());
      if(head){figure.position.z+=origin.z-head.z;figure.position.y+=origin.y-head.y;}
      return;
    }
    const riding=type==='ride',seated=riding||type==='read';
    if(seated&&sides[0].leg[0]){
      const hip=sides[0].leg[0].getWorldPosition(new Vector3());
      figure.position.y+=origin.y+(riding ? .87 : .64)-hip.y;
      figure.updateWorldMatrix(true,true);
    }
    function world(x,y,z){return new Vector3(origin.x+x*Math.cos(yaw)+z*Math.sin(yaw),origin.y+y,origin.z-x*Math.sin(yaw)+z*Math.cos(yaw));}
    for(const {sign,arm,leg} of sides){
      const phase=t+(sign===1?0:Math.PI);
      if(seated){
        // The front of the bicycle is +Z. The forward pedal descends on its power stroke.
        const y=riding ? .36-.145*Math.sin(phase) : .11;
        const z=riding ? .16+.145*Math.cos(phase) : .42;
        solve(leg,world(sign*.15,y,z),world(sign*.2,.58,.85));
      }
      const hand=type==='ride'?[sign*.21,1.01,.64]:type==='read'?[sign*.19,1.02,.53]:[sign*.18,1.18+(sign<0 ? .12*Math.sin(t) : 0),.39];
      solve(arm,world(...hand),world(sign*.53,.85,.14));
    }
  }
  return {apply,restore};
}
