import flood from './production-day4-flood-audio.json' with {type:'json'};
import ringkas from './production-day4-ringkas-audio.json' with {type:'json'};
import gandakan from './production-day4-gandakan-audio.json' with {type:'json'};
import day4 from './production-day4-audio.json' with {type:'json'};
import day3 from './production-day3-audio.json' with {type:'json'};
import day1 from './production-day1-audio.json' with {type:'json'};
import day2 from './production-day2-audio.json' with {type:'json'};

/** Existing Day 1 keys remain stable; every Day 2 key has its own prefix. */
export const STORY_CLIPS=Object.freeze({...day1,...day2,...day3,...day4,...gandakan,...ringkas,...flood});
export const clipFor=key=>Object.hasOwn(STORY_CLIPS,key)?STORY_CLIPS[key]:null;
export default STORY_CLIPS;
