import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Vector3} from 'three';
import {loadTestAvatars} from './avatar_v15_test_asset.mjs';
import {day4Scenario} from '../game-src/production-day4.js';
import {day4Scenario as archive} from '../game-src/production-day4-r5-archive.js';
import {compileScenario,validateScenario,srtFor} from '../game-src/production-scenario.js';
import {createProductionStage} from '../game-src/production-stage.js';
import {resolveProductionDraft} from '../game-src/production-draft-migration.js';
import {loadStoryAudio} from '../game-src/production-story-audio.js';
import script from '../game-src/production-day4-flood-script.json' with {type:'json'};
import audio from '../game-src/production-day4-flood-audio.json' with {type:'json'};

const scenario=day4Scenario(),compiled=compileScenario(scenario);
assert.equal(scenario.set,'flood');assert.equal(scenario.worldPhaseOnComplete,undefined);
assert.equal(compiled.shots.length,27);assert.ok(compiled.duration<125);
assert.equal(resolveProductionDraft(archive()).set,'flood');
const customized=archive();customized.shots[0].duration+=.15;
assert.equal(resolveProductionDraft(customized).set,'gandakan','Authored server edits must survive');
const invalid=structuredClone(scenario);invalid.shots[0].flood.water=-.1;
assert.throws(()=>validateScenario(invalid),/genangan/);
for(const line of script.lines){const shot=compiled.shots.find(s=>s.id===line.id),key='day4r6-'+line.id;
  if(audio[key]){assert.equal(shot.speeches[0].key,key);assert.equal(audio[key].text,line.text);assert.ok(fs.existsSync('public/audio/produksi/day-4/'+audio[key].file));}
  else {assert.equal(shot.plannedSpeech,key);assert.equal(shot.caption,line.text);assert.equal(shot.speeches.length,0);}
}
await loadTestAvatars();
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const stage=await createProductionStage(scenario);
const snapshot=(time,aspect)=>{stage.pose(time,aspect);return [stage.flood.water.position.y,...stage.flood.board.position.toArray(),...stage.flood.sandal.position.toArray(),...stage.camera.position.toArray(),...stage.actors.get('ardhy').figure.position.toArray()];};
for(const aspect of [9/16,1,16/9])for(const shot of compiled.shots){
  const t=shot.start+shot.duration*.65,a=snapshot(t,aspect);stage.pose(compiled.duration-.1,aspect);assert.deepEqual(snapshot(t,aspect),a,'Seek must be deterministic: '+shot.id);
  assert.ok(a.every(Number.isFinite));
  if(!['intro','drift','hose','trace','sign','secure','rig','lift','drain','question'].includes(shot.id)){
    const actor=stage.actors.get(shot.focus),head=actor.head.getWorldPosition(new Vector3()).project(stage.camera);
    assert.ok(Math.abs(head.x)<.96&&Math.abs(head.y)<.96&&head.z<1,'Speaker framing '+shot.id+' '+aspect);
  }
}
const lift=compiled.shots.find(s=>s.id==='lift'),drain=compiled.shots.find(s=>s.id==='drain');
stage.pose(lift.start+.01);const before=stage.flood.board.position.clone();
stage.pose(lift.end-.01);assert.ok(stage.flood.board.position.distanceTo(before)>2.5);
stage.pose(drain.start+.01);const high=stage.flood.water.position.y;
stage.pose(drain.end-.01);assert.ok(stage.flood.water.position.y<high-.08);
assert.equal(stage.scene.fog,null,'No distant fog wall on intro');
for(const name of ['Citizen_open_shoe_foot_coverage','Citizen_skirt_leg_coverage'])assert.equal(stage.actors.get('demian').figure.getObjectByName(name)?.visible,true,'Barefoot needs real skinned feet/calves');
stage.dispose();delete globalThis.document;
const context={decodeAudioData:async()=>({duration:180}),createBuffer:(_c,n,rate)=>({duration:n/rate,getChannelData:()=>new Float32Array(n)})};
const tracks=await loadStoryAudio(scenario,context,{fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
const music=tracks.filter(t=>t.kind==='okeGas');assert.equal(music.length,1);assert.ok(Math.abs(music[0].duration-13.7)<.001);
assert.ok(tracks.some(t=>t.foley==='water'));assert.ok(tracks.some(t=>t.foley==='rain'));assert.ok(tracks.some(t=>t.kind==='background'));
assert.equal(tracks.filter(t=>t.key).length,Object.keys(audio).length);
assert.equal(srtFor(scenario),fs.readFileSync('docs/script/day4-flood.srt','utf8'));
console.log(`PASS Day 4 flood: ${compiled.shots.length} shots, ${compiled.duration.toFixed(2)}s; seek, framing, water/lift, old drafts, audio routing. Voice clips: ${Object.keys(audio).length}/${script.lines.length}.`);
