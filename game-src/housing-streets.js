import plan from './griya-layout.json' with {type:'json'};
export const ESTATE_ENTRY=Object.freeze({x:plan.westStreetX,z:plan.firstLaneZ});

// Front is the direction of the street along world Z.
export const frontOf=plot=>plot.front===-1?-1:1;
export function houseEntry(plot,offset=5){
  const front=frontOf(plot);
  return {x:plot.x,z:plot.z+front*offset,yaw:front===1?0:Math.PI,cameraYaw:front===1?Math.PI:0};
}
export function estateStreets(plots){
  const lanes=new Map(),blocks=new Map();
  for(const plot of plots){
    const pair=Math.floor((plot.number-1)/2),street=Math.floor(pair/plan.columns);
    const offset=plan.blockWidth*Math.floor(street/plan.lanesPerBlock);
    const west=plan.westStreetX+offset,east=plan.eastStreetX+offset;
    const lane=plot.z+plan.lotSize/2*frontOf(plot);
    const originalX=plan.firstColumnX+offset+plan.lotSize*(pair%plan.columns);
    const originalLane=plan.firstLaneZ+2*plan.lotSize*(street%plan.lanesPerBlock);
    if(plot.x!==originalX||lane!==originalLane){
      lanes.set(plot.x+','+lane,{from:[plot.x-plan.lotSize/2,lane],to:[plot.x+plan.lotSize/2,lane],width:6});
      continue;
    }
    lanes.set(west+','+lane,{from:[west,lane],to:[east,lane],width:6});
    blocks.set(offset,Math.max(lane,blocks.get(offset)||0));
  }
  const streets=[...lanes.values()];
  for(const [offset,end] of blocks){
    for(const x of [plan.westStreetX+offset,plan.eastStreetX+offset])
      streets.push({from:[x,plan.marketStreetZ],to:[x,end],width:5});
  }
  if(blocks.size)streets.push({from:[plan.westStreetX,plan.marketStreetZ],to:[plan.eastStreetX+Math.max(...blocks.keys()),plan.marketStreetZ],width:7});
  return streets;
}
export const placed=(asset,placements)=>({...asset,...placements?.[asset.id]});
