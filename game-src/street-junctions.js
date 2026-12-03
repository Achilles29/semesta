import * as THREE from 'three';
import {CAPITAL_LAYOUT,WORLD_ROUTES} from './republic-world-layout.js';
import {PUBLIC_STORY_ROADS} from './citizen-story-homes.js';

// Rectangles in X/Z, in counterclockwise order. Regional roads may be diagonal.
export function roadFootprint({from:[x,z],to:[endX,endZ],width}){
  const dx=endX-x,dz=endZ-z,k=width/(2*Math.hypot(dx,dz)),ox=dz*k,oz=-dx*k;
  return [[x+ox,z+oz],[endX+ox,endZ+oz],[endX-ox,endZ-oz],[x-ox,z-oz]];
}
export const gravelFootprints=[...CAPITAL_LAYOUT.roads,...PUBLIC_STORY_ROADS,
  ...WORLD_ROUTES.flatMap(r=>r.points.slice(1).map((to,i)=>({from:r.points[i],to,width:r.width})))
].map(roadFootprint);

function subtract(polygon,clip){
  let remaining=polygon;
  const pieces=[];
  for(let i=0;i<clip.length&&remaining.length>=3;i++){
    const a=clip[i],b=clip[(i+1)%clip.length];
    const distance=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
    const edges=remaining.map(distance);
    if(edges.every(d=>d<=1e-8))return [polygon];
    const inside=[],outside=[];
    for(let j=0;j<remaining.length;j++){
      const p=remaining[j],n=(j+1)%remaining.length,q=remaining[n],dp=edges[j],dq=edges[n];
      (dp>=0?inside:outside).push(p);
      if((dp<0)!==(dq<0)){
        const fraction=dp/(dp-dq),hit=[p[0]+fraction*(q[0]-p[0]),p[1]+fraction*(q[1]-p[1])];
        inside.push(hit);outside.push(hit);
      }
    }
    if(outside.length>=3)pieces.push(outside);
    remaining=inside;
  }
  return pieces;
}
export function streetPatches(footprint,exclusions){
  const xs=footprint.map(p=>p[0]),zs=footprint.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
  let pieces=[footprint];
  for(const clip of exclusions){
    if(clip.every(p=>p[0]<=left)||clip.every(p=>p[0]>=right)||clip.every(p=>p[1]<=top)||clip.every(p=>p[1]>=bottom))continue;
    pieces=pieces.flatMap(p=>subtract(p,clip));
  }
  return pieces;
}
export function streetSurface(patches,heightAt,lift){
  const points=[],uv=[],indices=[];
  for(const polygon of patches){
    const start=points.length/3;
    for(const [x,z] of polygon){points.push(x,heightAt(x,z)+lift,z);uv.push(x/2,z/2);}
    for(let i=1;i+1<polygon.length;i++)indices.push(start,start+i+1,start+i);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  g.userData.streetUV=true;return g;
}
