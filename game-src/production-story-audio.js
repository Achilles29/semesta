import {STORY_CLIPS as clips} from './production-audio-catalog.js';
import music from './production-day1-music.json' with {type:'json'};
import background from './production-day1-background.json' with {type:'json'};
import {compileScenario} from './production-scenario.js';
import {speechCues} from './production-speech-cues.js';

const cache=new Map();
export const hasStoryAudio=scenario=>scenario.shots.some(s=>speechCues(s).length||s.sound||s.protest||(['development','gang','warung','flood'].includes(scenario.set)&&s.musicBedVolume>0));
function assetUrl(file,directory='day-1'){
  const avatarBase=new URL(globalThis.window?.SEMESTA_AVATAR_V15_BASE||'../public/models/characters/v15/',globalThis.location?.href||'http://localhost/project/admin/');
  return new URL('../../../audio/produksi/'+directory+'/'+file,avatarBase).href;
}
export function storyAudioUrl(key){
  if(!Object.hasOwn(clips,key))throw new Error('Klip suara tidak dikenal.');
  return assetUrl(clips[key].file,clips[key].directory);
}
export async function loadStoryAudio(scenario,context,{rhythm=true,voices=true,fetcher=globalThis.fetch}={}){
  const compiled=compileScenario(scenario),cues=compiled.shots.flatMap(shot=>speechCues(shot).map(cue=>({...cue,start:shot.start+(cue.offset??.3)})));
  const keys=voices?[...new Set(cues.map(c=>c.key))]:[];
  const useMusic=rhythm&&compiled.shots.some(s=>s.sound);
  const useBed=rhythm&&['republic','construction','development','market','gang','warung','gandakan','flood'].includes(scenario.set)&&(cues.length>0||['development','gang','warung','flood'].includes(scenario.set))&&(useMusic||compiled.shots.some(s=>s.musicBedVolume!==undefined));
  if(useMusic)keys.push('okeGas');
  if(useBed)keys.push('background');
  await Promise.all(keys.map(async key=>{
    if(!cache.has(key))cache.set(key,(async()=>{
      const response=await fetcher(key==='background'?assetUrl(background.file):key==='okeGas'?assetUrl(music.file):storyAudioUrl(key));
      if(!response.ok)throw new Error('Audio '+key+' gagal dimuat ('+response.status+').');
      return context.decodeAudioData(await response.arrayBuffer());
    })().catch(error=>{cache.delete(key);throw error;}));
    await cache.get(key);
  }));
  const tracks=[],musicTracks=[];
  if(voices)for(const cue of cues)tracks.push({buffer:await cache.get(cue.key),offset:cue.start,volume:cue.volume??.95,key:cue.key,castId:clips[cue.key].castId});
  for(const shot of compiled.shots){
    if(useMusic&&shot.sound){
      const prior=musicTracks.at(-1),volume=shot.musicVolume??.55,sourceOffset=shot.musicOffset||0;
      // Carry the same source across cuts without resetting or fading every line.
      if(prior&&Math.abs(prior.offset+prior.duration-shot.start)<.001&&Math.abs(prior.sourceOffset+prior.duration-sourceOffset)<.001&&prior.volume===volume)prior.duration+=shot.duration;
      else musicTracks.push({buffer:await cache.get('okeGas'),offset:shot.start,sourceOffset,duration:shot.duration,volume,kind:'okeGas'});
    }
  }
  if(useBed){
    const bedTracks=[],buffer=await cache.get('background'),sourceDuration=buffer.duration||background.duration;
    let sourceOffset=0;
    for(const shot of compiled.shots){
      if(shot.sound){sourceOffset=0;continue;}
      const volume=shot.musicBedVolume??.55;
      let elapsed=0;
      while(elapsed<shot.duration-.000001){
        if(sourceOffset>=sourceDuration-.000001)sourceOffset=0;
        const duration=Math.min(shot.duration-elapsed,sourceDuration-sourceOffset),offset=shot.start+elapsed,prior=bedTracks.at(-1);
        if(volume>0){
          if(prior&&Math.abs(prior.offset+prior.duration-offset)<.001&&Math.abs(prior.sourceOffset+prior.duration-sourceOffset)<.001&&prior.volume===volume)prior.duration=offset+duration-prior.offset;
          else bedTracks.push({buffer,offset,sourceOffset,duration,volume,kind:'background',fade:.4});
        }
        sourceOffset+=duration;elapsed+=duration;
      }
    }
    tracks.push(...bedTracks);
  }
  const speech=voices?cues.map(c=>({start:c.start,end:c.start+clips[c.key].duration})):[];
  for(const track of [...tracks.filter(t=>t.kind),...musicTracks])track.volumePoints=duckMusic(track,speech);
  if(rhythm&&['construction','development','market','gang','warung','gandakan','flood'].includes(scenario.set))tracks.push(...constructionSounds(compiled,context));
  return [...tracks,...musicTracks];
}

/** Gain automation in track-relative seconds, shared by preview and export. */
export function duckMusic(track,speech){
  const end=track.offset+track.duration,low=track.kind==='okeGas'?Math.min(track.volume,.19):track.volume*.6;
  const points=[{time:0,volume:track.volume}],spans=[];
  // Sort first: multi-speaker protests may overlap or be authored out of order.
  for(const voice of [...speech].sort((a,b)=>a.start-b.start)){
    if(voice.end<track.offset||voice.start>end)continue;
    const start=Math.max(0,voice.start-track.offset-.12),stop=Math.min(track.duration,voice.end-track.offset+.12),last=spans.at(-1);
    if(last&&start-last.end<.45)last.end=Math.max(last.end,stop);else spans.push({start,end:stop});
  }
  for(const span of spans)points.push({time:Math.max(0,span.start-.12),volume:track.volume},{time:span.start,volume:low},{time:span.end,volume:low},{time:Math.min(track.duration,span.end+.3),volume:track.volume});
  return points;
}

/** Original deterministic Foley only: no generated words or recycled speech.
 * The same buffers/times feed preview and MP4. Subjective mix review is pending.
 */
function constructionSounds(compiled,context){
  if(typeof context.createBuffer!=='function')return [];
  const buffers=new Map(),tracks=[];
  const sound=(kind,duration)=>{
    const key=kind+':'+duration;
    if(buffers.has(key))return buffers.get(key);
    const rate=24000,buffer=context.createBuffer(1,Math.ceil(duration*rate),rate),data=buffer.getChannelData(0);
    let seed=kind.split('').reduce((n,c)=>n+c.charCodeAt(0),73),smooth=0;
    for(let i=0;i<data.length;i++){
      seed=(1664525*seed+1013904223)>>>0;
      const noise=seed/2147483648-1,t=i/rate;
      smooth=.88*smooth+.12*noise;
      let value=0;
      if(kind==='message')value=.36*(Math.sin(t*2*Math.PI*(t<.065?760:1020))+.18*Math.sin(t*2*Math.PI*1520))*Math.exp(-t*12)*Math.min(t*100,1);
      if(kind==='metal')value=(.43*Math.sin(t*2*Math.PI*1070)+.22*Math.sin(t*2*Math.PI*1621)+.10*noise)*Math.exp(-t*10);
      if(kind==='step')value=(.5*smooth+.14*Math.sin(t*2*Math.PI*95))*Math.exp(-t*30);
      if(kind==='shutter')value=(noise-smooth)*.7*(Math.exp(-t*110)+(t>.083?.75*Math.exp(-(t-.083)*115):0));
      if(kind==='hammer')value=(.35*noise+.2*Math.sin(t*2*Math.PI*560))*Math.exp(-t*38);
      if(kind==='paper')value=(noise-smooth)*.18*Math.sin(Math.PI*t/duration)**2;
      if(kind==='scissors')value=(noise-smooth)*.5*Math.exp(-t*45);
      if(kind==='shuffle')value=smooth*.38*(.45+.55*Math.sin(t*2*Math.PI*2.1)**2)*Math.sin(Math.PI*t/duration)**2;
      if(kind==='engine')value=(smooth*.12+Math.sin(t*2*Math.PI*64)*.05+Math.sin(t*2*Math.PI*96)*.025)*Math.min(1,t*12,(duration-t)*12);
      if(kind==='rain')value=(smooth*.13+(noise-smooth)*.023)*(.83+.17*Math.sin(t*2.3))*Math.min(1,t*4,(duration-t)*4);
      if(kind==='water')value=(smooth*.30+.025*Math.sin(t*2*Math.PI*(210+34*Math.sin(t*8))))*Math.min(1,t*5,(duration-t)*5);
      if(kind==='splash')value=(smooth*.5+(noise-smooth)*.08)*Math.exp(-t*7)*Math.min(1,t*35);
      if(kind==='applause'){
        // Three irregular hands: short broadband bursts, no vocal simulation.
        for(const [period,phase] of [[.31,.03],[.39,.17],[.46,.22]]){const local=(t+phase)%period;value+=noise*.17*Math.exp(-local*75);}
        value*=Math.min(1,t*12,(duration-t)*6);
      }
      data[i]=value;
    }
    buffers.set(key,buffer);return buffer;
  };
  const add=(kind,offset,duration,volume)=>tracks.push({buffer:sound(kind,duration),offset,duration,volume,kind:'foley',foley:kind,fade:.01});
  if(compiled.scenario.set==='flood')add('rain',0,compiled.shots.find(s=>s.id==='order').end,.22);
  for(const shot of compiled.shots){
    if(compiled.scenario.set==='flood'){
      if(shot.flood.pump){add('engine',shot.start,shot.duration,.30);add('water',shot.start,shot.duration,.40);}
      if(['rig','lift'].includes(shot.id))add('engine',shot.start,shot.duration,.55);
      if(shot.id==='drain')add('water',shot.start,shot.duration,.85);
      if(shot.id==='drift')for(const t of [.3,.9,1.5])add('splash',shot.start+t,.45,.42);
      if(shot.id==='lift')add('metal',shot.start+.3,.7,.48);
    }
    if(compiled.scenario.set==='market'&&shot.id==='click')add('shutter',shot.start+.45,.24,.87);
    if(compiled.scenario.set==='gandakan'){
      const beat=shot.id.replace(/^r[45]-/,'');
      if(beat==='15'||beat==='23')add('paper',shot.start+.38,.52,.62);
      if(beat==='18')add('message',shot.start+.14,.28,.55);
      if(['19','24','25'].includes(beat))add('engine',shot.start+.15,1.8,.36);
    }
    if(compiled.scenario.set==='warung'){
      if(shot.id==='headline')add('message',shot.start+.12,.31,.80);
      if(['order','serve'].includes(shot.id))for(const t of [.28,.74,1.22,1.72])add('hammer',shot.start+t,.15,.55);
      if(['ladle','swap','dot'].includes(shot.id))add('metal',shot.start+.66,.44,.95);
      if(shot.id==='macro')add('shutter',shot.start+.48,.24,1.03);
      if(['receipt','pay'].includes(shot.id))add('paper',shot.start+.22,.6,1.13);
    }
    if(compiled.scenario.set==='gang'){
      if(shot.caption)add('message',shot.start+.13,.29,1.248);
      if(shot.id==='unbox'){add('paper',shot.start+.17,.72,1.968);add('metal',shot.start+1.05,.48,1.32);}
      if(shot.id==='delivered')add('hammer',shot.start+.1,.19,1.128);
    }
    const actors=Object.values(shot.actors);
    const walkers=actors.filter(a=>['Walk','Run','Carry'].includes(a.action)&&a.to&&a.visible!==false);
    // A group gets one restrained footstep layer, not twelve identical impacts.
    if(walkers.length){const delay=Math.min(...walkers.map(a=>a.delay||0)),end=Math.max(...walkers.map(a=>(a.delay||0)+(a.activeDuration??shot.duration)));for(let t=delay+.12;t<Math.min(shot.duration,end)-.18;t+=.48)add('step',shot.start+t,.18,Math.min(.4,.17+walkers.length*.025));}
    if(actors.some(a=>a.action==='Build'))for(let t=.3;t<shot.duration-.18;t+=.72)add('hammer',shot.start+t,.18,.22);
    if(shot.props?.excavator==='digging')add('engine',shot.start,shot.duration,.7);
    if(actors.some(a=>a.action==='Applaud'))add('applause',shot.start+.1,Math.min(1.6,shot.duration-.1),.7);
    const ribbon=shot.props?.ribbon;
    if(ribbon&&typeof ribbon==='object'&&ribbon.to==='cut')add('scissors',shot.start+shot.duration*ribbon.at,.15,.65);
    const folder=shot.props?.folder;
    if(folder&&typeof folder==='object')add('paper',shot.start+shot.duration*folder.at,.25,.4);
    if(shot.protest){const from=shot.protest.from??0,to=shot.protest.to??1;for(let t=from*shot.duration+.12;t+1.1<=to*shot.duration;t+=1.4)add('shuffle',shot.start+t,1.1,.18+shot.protest.level*.22);}
  }
  return tracks;
}
