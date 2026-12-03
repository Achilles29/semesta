import * as THREE from 'three';
import {republicGeometry} from './republic-geometry.js';
import {createDay3Set} from './production-day3-set.js';
import {createCapitalContext} from './republic-capital-scene.js';
import {CIVIC_FACILITIES,developmentGroundHeight} from './civic-development-layout.js';
import {STORY_HOMES,storyHomeGround} from './citizen-story-homes.js';
import {createGripRig} from './production-grip-rig.js';

const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
export function floodState(sample){
  const cue=sample.shot.flood,p=smooth(sample.elapsed/sample.shot.duration);
  const value=v=>Array.isArray(v)?THREE.MathUtils.lerp(v[0],v[1],p):v;
  return {...cue,water:value(cue.water),lift:value(cue.lift)};
}

/** A film-only incident in the existing Day 3 neighborhood. No world mutation. */
export function createFloodSet({owned,geometries,materials,textures}){
  const occluders=[],g=republicGeometry({geometries,materials,textures,occluders});
  const home=STORY_HOMES.find(h=>h.id==='founder-demian');
  const city=g.group(owned,'Day4ExistingCity',[-home.x,-storyHomeGround(home),-home.z-6]);
  // The coarse city terrain otherwise interpolates above the doorstep and
  // hides ankles/canal. Flatten only this filmed neighborhood, at house grade.
  const heightAt=(x,z,place)=>x>108&&x<265&&z>-122&&z<65?storyHomeGround(home):developmentGroundHeight(x,z,place);
  const capital=createCapitalContext({parent:city,geometries,materials,textures,phase:'after-day2',includeCore:true,heightAt});
  const development=createDay3Set({owned:city,geometries,materials,textures});
  development.pose({elapsed:1,shot:{duration:1,development:{homes:1,facilities:Object.fromEntries(CIVIC_FACILITIES.filter(f=>f.category!=='economy').map(f=>[f.id,1]))}}},0);
  occluders.push(...capital.occluders,...development.occluders);
  const root=g.group(owned,'Day4FloodIncident');
  g.box(root,'NeighborhoodRoad','#647e81',[6,-.035,3.7],[30,.06,6]);
  for(const x of [-8,20])g.box(root,'RoadEdge','#c8cbb8',[x,.035,3.7],[.12,.07,6]);
  for(let i=0;i<15;i++)g.box(root,'PavingJoint','#9aa9a3',[-8+i*2,.003,.68],[.025,.006,.55]);
  // Canal at the verge, with distinct bed/curbs and an open outlet. The film's
  // shallow foreground uses separate levels to avoid co-planar flickering.
  g.box(root,'DrainBed','#25454b',[3,.015,0],[14,.03,.7]);
  for(const z of [-.44,.44])g.box(root,'DrainCurb','#bcc3ba',[3,.12,z],[14,.24,.16]);
  const channel=g.box(root,'DrainWater','#3697a6',[3,.075,0],[14,.035,.66],{roughness:.2,metalness:.2});
  const water=g.box(root,'StreetPuddle','#508d9b',[-3.5,.12,2.7],[8.8,.045,5.1],{roughness:.23,metalness:.28});
  water.castShadow=false;channel.castShadow=false;
  const rippleGeo=g.geometry('water-ripple',()=>new THREE.TorusGeometry(.11,.006,4,16));
  const ripples=[];
  for(let i=0;i<32;i++){
    const r=g.mesh(root,'RainRipple',rippleGeo,g.material('#b3d9d7',{roughness:.4}),[-7.5+(i%8)*1.02,.148,.55+Math.floor(i/8)*1.2]);
    r.rotation.x=-Math.PI/2;r.castShadow=false;r.receiveShadow=false;r.userData.seed=i*.617;ripples.push(r);
  }
  const flows=[];for(let i=0;i<14;i++){const o=g.box(root,'ChannelCurrent','#bedfe0',[0,.104,0],[.32,.007,.035]);o.castShadow=false;flows.push(o);}
  const board=g.group(root,'BlockingAwardBoard',[4.7,0,0]);
  g.box(board,'BlockingFooting','#858b87',[0,.28,0],[2.5,.56,1.25]);
  for(const x of [-.95,.95])g.beam(board,'BillboardPost','#657372',[x,.4,0],[x,2.8,0],.055);
  g.sign(board,'AwardHeadline',['TERIMA KASIH','PASCA BOWOW','ATAS PEMBANGUNAN KOTA'],[0,2.65,0],[3.6,1.3],{background:'#a52938',color:'#fff6d8',font:74});
  // Readable, intentionally illustrated portrait on the physical sign.
  const portrait=g.group(board,'PresidentialPortrait',[0,1.55,.09]);
  g.ball(portrait,'PortraitHead','#b68763',[0,.09,0],[.28,.32,.04]);
  g.box(portrait,'PortraitPeci','#25292b',[0,.38,0],[.55,.18,.09]);
  g.box(portrait,'PortraitSafari','#f2e9d6',[0,-.28,0],[.65,.35,.07]);
  for(const x of [-.09,.09])g.ball(portrait,'PortraitEye','#263138',[x,.13,.04],[.025,.022,.01]);
  g.box(portrait,'PortraitSmile','#673e34',[0,-.045,.05],[.14,.025,.012]);
  const sandal=g.group(root,'DemianFloatingSandal');
  g.ball(sandal,'SandalSole','#e59d45',[0,0,0],[.1,.025,.20]);
  for(const side of [-1,1])g.beam(sandal,'SandalStrap','#274d61',[0,.045,.04],[side*.08,.025,-.07],.012);
  const drySandal=g.group(root,'DemianOtherSandal');
  const sole=g.ball(drySandal,'DrySole','#e59d45',[0,0,0],[.1,.025,.20]);sole.castShadow=false;
  const pump=g.group(root,'StreetPump',[1.5,.1,1.3]);
  g.box(pump,'PumpEngine','#c63e32',[0,.23,0],[.58,.45,.49]);
  for(const x of [-.34,.34])g.beam(pump,'PumpFrame','#34444b',[x,0,-.34],[x,.65,-.34],.035);
  const hoseCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(1.5,.28,1.5),new THREE.Vector3(.6,.23,1.8),new THREE.Vector3(-1.5,.2,1.0),new THREE.Vector3(-3.6,.24,1.3)]);
  const hose=g.mesh(root,'PumpHose',new THREE.TubeGeometry(hoseCurve,32,.06,8,false),g.material('#353b3b'));
  const jet=g.beam(root,'PumpOutletWater','#badfe0',[-3.6,.24,1.3],[-4.1,.15,1.5],.035);jet.castShadow=false;
  const machine=g.group(root,'Excavator',[8,0,-.3]);
  for(const x of [-.8,.8]){
    g.box(machine,'ExcavatorTrack','#29383b',[x,.34,0],[.48,.58,2.7]);
    for(let i=0;i<7;i++){const wheel=g.cylinder(machine,'TrackWheel','#53696d',[x,.35,-1.02+i*.34],.23,.49);wheel.rotation.z=Math.PI/2;}
  }
  g.box(machine,'ExcavatorBase','#dca32c',[0,.86,0],[2,.48,2]);
  g.box(machine,'ExcavatorCounterweight','#e4ac2e',[.4,1.2,-.9],[1.5,.6,.65]);
  const seat=g.group(machine,'OperatorSeatAnchor',[-.45,.62,.1]);
  g.box(machine,'OperatorSeat','#253b43',[-.45,1.05,.1],[.48,.12,.46]);
  g.box(machine,'SeatBack','#253b43',[-.45,1.35,-.12],[.48,.58,.1]);
  for(const x of [-.95,.1])for(const z of [-.6,.6])g.beam(machine,'CabinFrame','#304b54',[x,1,z],[x,2.5,z],.035);
  g.box(machine,'CabinRoof','#edb73f',[-.43,2.55,0],[1.25,.13,1.4]);
  g.box(machine,'ControlConsole','#354e55',[-.45,1.25,.43],[.7,.2,.19]);
  for(const x of [-.7,-.2])g.beam(machine,'ControlLever','#1f3037',[x,1.35,.43],[x,1.57,.38],.02);
  const boom=g.beam(root,'ExcavatorBoom','#e1a52c',[8.4,1.3,.2],[7,4.2,.2],.17);
  const arm=g.beam(root,'ExcavatorArm','#efb936',[7,4.2,.2],[4.7,3.9,0],.13);
  const hydraulic=g.beam(root,'HydraulicPiston','#aebabe',[8.35,1.4,.2],[7.05,3.9,.2],.045);
  const hook=g.group(root,'LiftingHook');g.box(hook,'SteelHook','#546f75',[0,0,0],[.30,.32,.28]);
  const slings=[-1,1].map(side=>g.beam(root,'LiftSling','#e9b842',[0,0,0],[side,.5,0],.026));
  const barriers=g.group(root,'SafetyCones');
  for(const x of [2.4,4.5,6.6,9.5]){g.box(barriers,'ConeFoot','#34434b',[x,.035,1.9],[.4,.07,.4]);g.mesh(barriers,'Cone',new THREE.ConeGeometry(.16,.5,12),g.material('#ef7b2b'),[x,.32,1.9]);g.cylinder(barriers,'ConeStripe','#f3ede0',[x,.35,1.9],.09,.07);}
  const broom=g.group(root,'DrainCleaningTool');g.beam(broom,'BroomHandle','#a98048',[0,0,0],[0,-.9,.2],.022);g.box(broom,'BroomHead','#536f53',[0,-.9,.2],[.35,.13,.12]);
  const phone=g.group(root,'SheazaPhone');g.box(phone,'PhoneBody','#243942',[0,0,0],[.11,.21,.018]);
  g.sign(phone,'LivePhoneScreen',['LIVE'],[0,0,.012],[.10,.18],{background:'#ac233c',color:'#fff3df',font:130});
  const grip=createGripRig(THREE),v=new THREE.Vector3(),q=new THREE.Quaternion();
  function attach(prop,actor,side='R',offset=[0,0,0]){
    const anchor=actor?.figure.userData.getGrip?.('hand'+side);if(!anchor)return;
    anchor.getWorldPosition(prop.position);anchor.getWorldQuaternion(prop.quaternion);prop.position.add(v.fromArray(offset).applyQuaternion(prop.quaternion));
  }
  function hand(actor,local){
    if(!actor)return;const f=actor.figure;f.updateMatrixWorld(true);const target=f.localToWorld(v.fromArray(local)).toArray();
    grip({model:actor},{x:f.position.x,y:f.position.y,z:f.position.z,yaw:f.rotation.y,handTargets:{R:target}});
  }
  function beamAt(obj,a,b,radius){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.sub(av);obj.position.copy(av.addScaledVector(delta,.5));obj.scale.set(radius,delta.length(),radius);obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());}
  function pose(sample,actors){
    const s=floodState(sample),t=sample.time,id=sample.shot.id;
    water.position.y=.025+s.water*.10;water.scale.z=5.1*(.25+.75*s.water);water.visible=s.water>.07;
    channel.position.y=.052+s.water*.025;
    ripples.forEach((r,i)=>{const a=(t*.6+r.userData.seed)%1;r.visible=s.water>.07;r.position.y=water.position.y+.027;r.scale.setScalar(.3+a*2.2);});
    flows.forEach((o,i)=>{o.position.set(-4+((t*(s.lift>.2?2.8:.22)+i*.93)%14),channel.position.y+.021,Math.sin(i*4.3)*.22);});
    const lift=s.lift,up=smooth(lift/.35)*(1-smooth((lift-.78)/.22)),across=smooth((lift-.30)/.48);
    board.position.set(4.7+2.8*across,.8*up,-1.8*across);
    const tip=[board.position.x,board.position.y+3.8,board.position.z];
    const elbow=[7.1,4.5+.4*up,-.5*across];
    beamAt(boom,[8.4,1.3,.2],elbow,.17);beamAt(arm,elbow,tip,.13);beamAt(hydraulic,[8.35,1.45,.25],[elbow[0],elbow[1]-.4,elbow[2]+.05],.045);hook.position.fromArray(tip);
    slings.forEach((o,i)=>{o.visible=s.work&&id!=='secure';beamAt(o,tip,[board.position.x+(i?1:-1)*.95,board.position.y+2.9,board.position.z],.026);});
    barriers.visible=s.work||s.lift>0;jet.visible=s.pump;jet.scale.x=.035*(1+.12*Math.sin(t*18));
    pump.rotation.z=s.pump?Math.sin(t*35)*.006:0;
    const demian=actors.get('demian');
    // The footwear slot is hidden only in this filmed incident, never in preset data.
    demian.figure.traverse(o=>{
      if(!o.isMesh)return;
      if(o.userData.avatarSlot==='shoes')o.visible=false;
      // Closed boots normally hide these real skinned skin surfaces. Restore
      // them when the filmed character is barefoot; never leave missing calves.
      if(o.name==='Citizen_open_shoe_foot_coverage'||o.name==='Citizen_skirt_leg_coverage')o.visible=true;
    });
    const foot=demian.figure.getObjectByName('footL');foot?.getWorldPosition(drySandal.position);drySandal.position.y=.045;drySandal.quaternion.copy(demian.figure.quaternion);
    if(s.sandal==='hand'){hand(demian,[-.3,1.0,.38]);attach(sandal,demian,'R',[0,.04,0]);}
    else {sandal.position.set(-.8-.07*t,.16+.009*Math.sin(t*3),1.1+.14*Math.min(t,9));sandal.rotation.set(0,.3+Math.sin(t)*.12,0);}
    const operator=actors.get('ardhy'),seated=['rig','lift','drain','relief','credit','correction','cut','live','reaction','question'].includes(id);
    if(seated){seat.getWorldPosition(operator.figure.position);operator.figure.rotation.y=-Math.PI/2;operator.figure.updateMatrixWorld(true);hand(operator,[-.3,1.0,.4]);}
    const sheaza=actors.get('sheaza');hand(sheaza,[-.27,1.32,.38]);attach(phone,sheaza,'R',[0,.07,0]);
    // Keep screen facing the reverse angle for the reveal, not edge-on.
    phone.quaternion.copy(q.setFromEuler(new THREE.Euler(0,Math.PI,0)));
    broom.visible=id==='drain';if(broom.visible){const xel=actors.get('xel');hand(xel,[-.3,.9,.35]);attach(broom,xel);}
    root.updateMatrixWorld(true);
  }
  return {root,city,water,channel,board,sandal,phone,machine,occluders,pose,dispose(){development.dispose();capital.dispose();}};
}
