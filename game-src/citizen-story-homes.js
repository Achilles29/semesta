import {houseEntry,placed} from './housing-streets.js';
import registry from './citizen-story-homes.json' with {type:'json'};
import {publicTerrainHeight as terrainHeight} from './republic-world-layout.js';

// Stable public addresses, not account ownership. Never match an account by name.
export const STORY_HOMES=Object.freeze(registry.homes.map(h=>Object.freeze({...h})));
export const STORY_NEIGHBORHOOD=Object.freeze({name:'Kampung Perintis',minX:124,maxX:241,minZ:105,maxZ:222,entry:{x:125,z:226}});
export const PUBLIC_SITEPLAN_BOUNDS=Object.freeze({minX:-150,maxX:304,minZ:-166,maxZ:466});
export const STORY_ROADS=Object.freeze([
  {from:[122,10],to:[123,10],width:5},
  {from:[125,-81],to:[125,24],width:4},
  ...Array.from({length:6},(_,row)=>({from:[127,-79+row*20],to:[239,-79+row*20],width:4})),
]);
export function publicStoryHomes(placements={}){
  return STORY_HOMES.map(h=>placed({...h,z:h.z+200,front:Math.round((h.z+86)/20)%2===0?1:-1},placements));
}
export const PUBLIC_STORY_ROADS=[
  {from:[125,102],to:[125,226],width:4},
  ...[124,164,204].map(z=>({from:[125,z],to:[244,z],width:5})),
];
export function storyHomeLocation(id,placements){
  const h=publicStoryHomes(placements).find(h=>h.id===id);if(!h)return null;
  return {id:h.id,name:`Rumah ${h.name}`,entry:houseEntry(h,6),tag:h.address,
    description:`Rumah disiapkan untuk ${h.name}, warga cerita gelombang pertama. Nama ini belum terhubung ke akun game. Ruang tamu terbuka untuk kunjungan. Klaim kepemilikan menunggu layanan verifikasi; nama akun yang sama tidak otomatis menjadi pemilik.`};
}
export const storyHomeGround=h=>Math.max(...[-4,4].flatMap(x=>[-4,4].map(z=>terrainHeight(h.x+x,h.z+z))))+.06;
