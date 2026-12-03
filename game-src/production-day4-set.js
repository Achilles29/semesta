import * as THREE from 'three';
import {createGripRig} from './production-grip-rig.js';

// The painter's lettering and portrait are redrawn at full resolution for every output ratio.
function paintedBoard(ctx){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  ctx.fillStyle='#f7e9c7';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w*.5,0);ctx.scale(w/512,h/690);
  function shape(color,path){ctx.fillStyle=color;ctx.fill(new Path2D(path));}
  function oval(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#ead7a5';ctx.fillRect(-238,16,476,398);
  oval(0,201,171,173,'#9cb5a0');
  shape('#5a5b49','M-189 408 Q-186 309 -66 288 L66 288 Q184 307 193 408 Z');
  shape('#faf3dc','M-180 405 Q-177 317 -66 295 L-29 283 L29 283 L66 295 Q172 318 183 405 Z');
  shape('#cfa37e','M-42 250 L42 250 L40 309 L2 330 L-39 307 Z');
  for(const side of [-1,1])oval(side*87,188,16,27,'#b48264');
  shape('#72523e','M-89 132 Q-94 91 -42 79 Q62 58 93 117 L85 211 Q76 264 34 283 Q1 299 -36 282 Q-78 265 -87 216 Z');
  shape('#dbaf88','M-83 135 Q-82 90 -39 85 Q62 69 87 120 L79 214 Q69 259 31 276 Q0 287 -33 276 Q-74 259 -82 214 Z');
  shape('#282c2b','M-90 134 L-83 65 Q-18 46 78 64 L91 131 Q4 117 -90 134 Z');
  shape('#464d49','M-80 73 Q-9 56 73 70 L73 79 Q10 69 -81 83 Z');
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    shape('#533d32','M15 166 Q38 148 66 162 L66 168 Q40 161 17 174 Z');
    oval(41,181,17,5,'#f1dbbc');oval(39,181,5,5,'#47392f');
    shape('#c28e6d','M58 208 Q76 200 75 215 Q62 222 50 218 Z');
    shape('#d7caaa','M-2 332 L42 296 L66 301 L38 347 Z');
    ctx.strokeStyle='#a99a7d';ctx.lineWidth=3;ctx.strokeRect(67,357,55,30);ctx.restore();
  }
  shape('#b48160','M-3 182 Q-3 207 -14 218 Q-3 229 13 220 L7 217 L-5 217 Z');
  shape('#785443','M-35 242 Q1 249 37 235 Q11 257 -23 249 Z');
  ctx.fillStyle='#b64131';ctx.fillRect(-237,431,474,5);ctx.textAlign='center';
  ctx.fillStyle='#982e25';ctx.font='bold 62px sans-serif';ctx.fillText('BELUM BAYAR',0,526,450);
  ctx.fillStyle='#243f39';ctx.font='bold 55px sans-serif';ctx.fillText('150.000 KOIN',0,607,446);
  ctx.restore();
}
export function createMarketSet({owned,geometries,materials,textures,box}){
  const shared=new THREE.BoxGeometry(1,1,1);geometries.add(shared);
  function panel(w,h,x,y,z,draw){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.round(768*h/w);
    draw(canvas.getContext('2d'));const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;textures.add(tex);
    const mat=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});materials.add(mat);
    const obj=new THREE.Mesh(shared,mat);obj.scale.set(w,h,.02);obj.position.set(x,y,z);owned.add(obj);return obj;
  }
  const sign=(bg,fg,text)=>(ctx)=>{const {width:w,height:h}=ctx.canvas;ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.fillStyle=fg;ctx.font='bold '+Math.round(h*.65)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,w/2,h/2,w*.93);};
  box('#ccb68e',[0,-.12,0],[60,.24,40]);
  for(let i=-6;i<=6;i++){
    const x=i*2.65;box(i%2?'#e6c794':'#e8d3ae',[x,1.7,-5],[2.55,3.45,1.4]);
    box(i%2?'#6f8e84':'#ae6749',[x,3.52,-4.9],[2.76,.35,2.3]);
    box('#476c68',[x,1.42,-4.24],[1.6,1.85,.13]);box('#d1ad73',[x,.68,-4],[2.1,.18,.72]);
  }
  for(let i=-4;i<=4;i++){
    box(i%2?'#cb6546':'#f3deac',[i*.64,2.87,-1.37],[.65,.12,2.9]);
    box(i%2?'#bd593e':'#f1d69b',[i*.64,2.72,.06],[.65,.26,.12]);
  }
  for(const x of [-2.79,2.79])box('#805f42',[x,1.43,-1.53],[.13,2.86,.13]);
  box('#97653f',[0,.57,-1.58],[4.9,1.12,.71]);box('#d9b47d',[0,1.15,-1.58],[5,.12,.86]);
  panel(2,.42,-1.12,2.18,-1.8,sign('#31534a','#fff1ca','LAPAK ZAINE'));
  panel(2.45,.4,2.75,2.3,-4.1,sign('#985e45','#fff0cc','PASAR WARGA'));
  for(let i=0;i<7;i++)box(['#577d61','#d9aa54','#b66849'][i%3],[1.65+i*.09,1.43,-1.53],[.07,.48,.37]);
  const bx=-.14,bz=.26;
  for(const x of [bx-.37,bx+.37]){const leg=box('#805c40',[x,.71,bz-.13],[.08,1.5,.1]);leg.rotation.z=x<bx?-.08:.08;}
  box('#77553c',[bx,1.21,bz],[1.28,1.72,.09]);
  const portrait=panel(1.18,1.58,bx,1.21,bz+.065,paintedBoard);
  const cover=panel(1.18,.61,bx,.745,bz+.09,sign('#e9d8b6','#8c7755',''));
  const blank=panel(1.18,1.58,bx,1.21,bz+.083,sign('#f3e4c5','#ae9979',''));
  function prop(color,size){
    const mat=new THREE.MeshStandardMaterial({color});materials.add(mat);
    const mesh=new THREE.Mesh(shared,mat);mesh.scale.fromArray(size);return mesh;
  }
  const phone=prop('#28363c',[.104,.188,.023]),lens=prop('#9fb8b3',[.022,.018,.016]);
  phone.add(lens);lens.scale.set(.19,.1,.7);lens.position.set(.28,.34,-.52);
  const sold=prop('#91a685',[.53,.36,.038]),brush=prop('#b17640',[.016,.32,.016]);
  const bristles=prop('#4e3e33',[.03,.056,.019]);brush.add(bristles);bristles.scale.set(1.65,.17,1.25);bristles.position.y=.57;
  function grip(mesh,actor){const anchor=actor?.figure.userData.getGrip?.('handR');if(anchor&&mesh.parent!==anchor)anchor.add(mesh);}
  const poseGrip=createGripRig(THREE);
  function reach(model,target){
    if(!model)return;
    const p=model.figure.position;
    poseGrip({model},{x:p.x,y:p.y,z:p.z,yaw:model.figure.rotation.y,handTargets:{R:target}});
  }
  function orient(mesh,x,y,z){
    if(!mesh.parent)return;
    const wanted=new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
    mesh.quaternion.copy(mesh.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wanted));
  }
  const palette=new THREE.Group();
  const oval=new THREE.SphereGeometry(1,16,10);geometries.add(oval);
  const dab=(color,x,z,w,h,depth,level)=>{
    const mat=new THREE.MeshStandardMaterial({color});materials.add(mat);
    const shape=new THREE.Mesh(oval,mat);shape.scale.set(w,h,depth);shape.position.set(x,level,z);palette.add(shape);
  };
  dab('#c09969',0,0,.145,.018,.095,0);
  for(const [i,color] of ['#3f6558','#b05944','#edcb7e','#ede0bf'].entries())dab(color,-.085+i*.048,.027,.019,.008,.016,.018);
  // A finished motif distinguishes the purchase from the easel in the flashback.
  for(const side of [-1,1]){
    const leaf=prop('#e6d99b',[.23,.44,.1]);leaf.rotation.z=side*.55;leaf.position.set(side*.11,side*.09,.53);sold.add(leaf);
  }
  const flashbacks=new Set(['earlier','price','credit','draw']);
  return {pose(sample,actors){
    const id=sample.shot.id,earlier=flashbacks.has(id),uncover=id==='reveal'?THREE.MathUtils.smoothstep(sample.elapsed,.25,1.5):0;
    blank.visible=earlier;portrait.visible=!earlier;
    cover.visible=!earlier&&(['sketch','pose','chin','return','arrive'].includes(id)||(id==='reveal'&&uncover<1));
    cover.scale.y=.61*(1-uncover);cover.position.y=.44+cover.scale.y/2;
    const painter=actors.get('zaine');
    const left=painter?.figure.userData.getGrip?.('handL');
    if(left&&palette.parent!==left)left.add(palette);
    orient(palette,.15,0,0);
    if(['sketch','chin','return'].includes(id))reach(painter,[-.56,1.43+.064*Math.sin(sample.elapsed*7),.44]);
    grip(brush,painter);orient(brush,-.24,0,-.97);brush.visible=['sketch','pose','chin','draw','return'].includes(id);
    grip(sold,actors.get('pasca'));sold.visible=earlier;sold.position.y=.05;
    if(['photo','click'].includes(id)){
      const model=actors.get('demian');
      if(model){const p=model.figure.position;reach(model,[p.x-.30,1.60,p.z+.13]);}
    }
    grip(phone,actors.get('demian'));orient(phone,0,-1.0,.06);phone.visible=['photo','click'].includes(id);
    if(phone.visible&&actors.get('demian'))actors.get('demian').productionParcel.visible=false;
  }};
}
