import * as THREE from 'three';

// Tile dimensions are in metres. Each box face receives UVs for its actual
// width/height, so large boulevards and small doorsteps share the same scale.
export function finishCitySurfaces(root,{textures,materials,geometries}){
  const surfaces={DistrictRoad:'asphalt',Trotoar:'paving',RaisedSite:'paving',MainVolume:'stucco'};
  const maps=new Map(),coats=new Map(),shapes=new Map();
  function tile(style){
    if(maps.has(style))return maps.get(style);
    const n=128,pixels=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const h=Math.imul(x+107,15319)^Math.imul(y+31,19237);
      const noise=((Math.imul(h^(h>>>7),31337)>>>9)&31);
      const joint=style==='paving'&&(y%32<2||(x+(Math.floor(y/32)%2)*32)%64<2);
      const v=joint?156:style==='asphalt'?186+noise*2:225+noise*.85;
      pixels.set([v,v,v,255],4*(x+n*y));
    }
    const t=new THREE.DataTexture(pixels,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;
    t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
    maps.set(style,t);textures.add(t);return t;
  }
  root.traverse(o=>{
    const style=surfaces[o.name];if(!style||!o.isMesh)return;
    const key=style+o.material.uuid;
    if(!coats.has(key)){const coat=o.material.clone();coat.map=tile(style);materials.add(coat);coats.set(key,coat);}
    o.material=coats.get(key);
    if(o.geometry.userData.streetUV)return;
    const dims=o.scale,shapeKey=dims.toArray().join(',');
    if(!shapes.has(shapeKey)){
      const shape=o.geometry.clone(),uv=shape.attributes.uv,norm=shape.attributes.normal;
      for(let i=0;i<uv.count;i++){
        const side=Math.abs(norm.getX(i))>.5,top=Math.abs(norm.getY(i))>.5;
        uv.setXY(i,uv.getX(i)*(side?dims.z:dims.x)/2,uv.getY(i)*(top?dims.z:dims.y)/2);
      }
      shapes.set(shapeKey,shape);geometries.add(shape);
    }
    o.geometry=shapes.get(shapeKey);
  });
}
