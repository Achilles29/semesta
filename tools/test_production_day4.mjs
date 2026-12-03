import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Vector3} from 'three';
import {loadTestAvatars} from './avatar_v15_test_asset.mjs';
import {createProductionStage} from '../game-src/production-stage.js';
import {day4Scenario} from '../game-src/production-day4-warung-scenario.js';
import {day4Scenario as latest} from '../game-src/production-day4-r5-archive.js';
import {day4Scenario as flood} from '../game-src/production-day4.js';
import {STORY_CLIPS} from '../game-src/production-audio-catalog.js';
import {compileScenario, sampleScenario, srtFor} from '../game-src/production-scenario.js';
import {resolveProductionDraft} from '../game-src/production-draft-migration.js';
import {day4Caption} from '../game-src/production-day4-social.js';
import {drawGangFrame} from '../game-src/production-day4-graphics.js';
import {hasStoryAudio,loadStoryAudio} from '../game-src/production-story-audio.js';

const scenario=day4Scenario(), compiled=compileScenario(scenario);
const current=latest(), timeline=compileScenario(current);
assert.equal(resolveProductionDraft(null).title,flood().title);
assert.equal(resolveProductionDraft(scenario).set,'flood');
const customized=structuredClone(scenario);
customized.title+=' (edit)';
assert.equal(resolveProductionDraft(customized).title,customized.title);
assert.equal(timeline.shots.length,18);
assert.equal(current.shots.flatMap(shot=>shot.speeches).length,11);
assert.ok(timeline.duration<70&&timeline.duration>55);
assert.equal(srtFor(current),fs.readFileSync('docs/script/day4-saya-gandakan-ringkas.srt','utf8').replaceAll('\r\n','\n'));
for(const shot of current.shots)for(const cue of shot.speeches){
  const clip=STORY_CLIPS[cue.key];
  assert.ok(fs.statSync('public/audio/produksi/'+(clip.directory||'day-1')+'/'+clip.file).size>100);
  assert.ok(clip.envelope.some(level=>level>.12));
  assert.ok((clip.phrases||clip.words).every(p=>p.start>=0&&p.end<=clip.duration+.001));
}
const keys=current.shots.flatMap(shot=>shot.speeches.map(c=>c.key));
assert.ok(keys.includes('day4r5-saya')&&keys.includes('day4-demian1')&&keys.includes('day4-pasca2'));
assert.ok(!keys.some(k=>k.startsWith('day4r4-')));
// Exercise the real GLB and action mixer. Applying seated IK a second time moves the
// pelvis below the bench and lifts both elbows; the old timeline-only checks missed it.
await loadTestAvatars();
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const stage=await createProductionStage(current);
const sari=stage.actors.get('sari').figure;
const position=name=>sari.worldToLocal(sari.getObjectByName(name).getWorldPosition(new Vector3()));
const seatShot=timeline.shots.find(shot=>shot.id==='r5-05');
for(const time of [seatShot.start+.1,timeline.duration-.3,seatShot.start+1]){
  stage.pose(time);
  if(time>seatShot.end)continue;
  assert.ok(Math.abs(position('root').y-.5)<.06,'Hips must remain at seat height');
  for(const side of ['L','R']){
    const wrist=position('hand'+side),elbow=position('forearm'+side);
    assert.ok(wrist.y>.53&&wrist.y<.70&&wrist.z>.20,'Hands rest over thighs');
    assert.ok(elbow.y>wrist.y&&elbow.y<.86,'Elbows hang below shoulders');
    assert.ok(Math.abs(position('foot'+side).y-.1)<.05);
  }
}
const hair=[];
stage.actors.get('ida').figure.traverse(o=>{if(o.isMesh&&o.userData.avatarSlot==='hair'&&o.visible)hair.push(o.userData.avatarVariant);});
assert.ok(hair.includes('bun'),'Bu Ida wears the skinned V15 bun');
stage.dispose();
delete globalThis.document;
assert.ok(day4Caption({},'gandakan').includes('PB berapa'));
assert.ok(day4Caption({},'warung').includes('sambal'));
assert.equal(compiled.shots.length,18);
assert.ok(Math.abs(compiled.duration-75.2)<.001);
assert.equal(scenario.worldPhaseOnComplete,undefined);
assert.equal(scenario.set,'warung');
assert.equal(srtFor(scenario),fs.readFileSync('docs/script/day4-satu-sendok.srt','utf8').replaceAll('\r\n','\n'));
assert.ok(day4Caption().includes('https://www.instagram.com/republikwkwkwk/'));
assert.ok(day4Caption().includes('Facebook · Republik Wkwkwk'));
assert.ok(day4Caption({Facebook:'https://www.facebook.com/profile.php?id=123'}).includes('?id=123'));
for(const shot of compiled.shots){
  const t=shot.start+.65;
  const sample=sampleScenario(compiled,t);
  assert.deepEqual(sample,sampleScenario(compileScenario(day4Scenario()),t));
  assert.ok(sample.actors[shot.focus].visible);
  assert.equal(shot.speech,undefined);
  for(const [width,height] of [[720,1280],[720,720],[1280,720]]){
    const labels=[];
    const ctx={canvas:{width,height},measureText:s=>({width:s.length*13}),save(){},restore(){},translate(){},rotate(){},beginPath(){},fill(){},roundRect(){},strokeText(){},fillText(text,x,y){labels.push({text,x,y});}};
    drawGangFrame(ctx,sample,{stall:true});
    const mark=labels.find(item=>item.text==='@republikwkwkwk');
    if(shot.id==='headline'){
      assert.ok(labels.some(x=>x.text==='Rp88.500/kg'));
      assert.ok(labels.some(x=>x.text.includes('PIHPS via ANTARA')));
    }
    assert.ok(mark.x>width*.65 && mark.y<height*.10);
    assert.ok(labels.every(({text})=>!/(https?:|\.com|facebook)/i.test(text)));
  }
}
assert.ok(hasStoryAudio(scenario));
const context={decodeAudioData:async()=>({duration:100}),createBuffer:(_channels,length)=>({getChannelData:()=>new Float32Array(length)})};
const tracks=await loadStoryAudio(scenario,context,{fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
assert.equal(tracks.filter(track=>track.foley==='message').length,1);
assert.ok(tracks.some(track=>track.kind==='background'));
const swap=compiled.shots.find(shot=>shot.id==='swap');
assert.ok(tracks.some(track=>track.foley==='metal'&&track.offset>swap.start&&track.offset<swap.end));
const closeup=compiled.shots.find(shot=>shot.id==='macro');
assert.ok(tracks.some(track=>track.foley==='shutter'&&track.offset>closeup.start&&track.offset<closeup.end));
console.log('PASS Day 4 short cut: cast audio, seated V15 rig, hair, older drafts and archived warung timeline.');
