import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {mountCitizenEconomy} from '../game-src/citizen-economy.js';

const win=new Window({url:'http://localhost/game/'});
globalThis.document=win.document;
globalThis.sessionStorage=win.sessionStorage;
let atMarket=false,accepted=false,saleAttempt=null;
const pages=[];
globalThis.confirm=()=>accepted;
globalThis.fetch=async(url,options)=>{
  const params=new URL(url).searchParams;
  const state={citizenId:1,balance:100000000,csrfToken:'test',goods:{},history:[],flats:[]};
  if(params.has('marketPage')){
    const page=Number(params.get('marketPage'));pages.push(page);
    state.stall={page,more:page===0,mine:[],catalog:{sawi:['Ikat sawi',25000,75000]},
      offers:[{id:17+page,item:'sawi',username:'penjual'+page,price:35000}]};
  }
  if(options.method==='POST'){
    saleAttempt=JSON.parse(options.body);
    return {ok:false,status:409,json:async()=>({error:'Barang sudah terjual. Segarkan lapak.'})};
  }
  return {ok:true,json:async()=>state};
};
const nav=document.createElement('nav');
const ui=mountCitizenEconomy({nav,apiUrl:'/api',signal:new AbortController().signal,
  getFacilities:()=>[{id:'pasar',name:'Pasar Warga',x:15,z:20,front:1,depth:26}],
  getPosition:()=>atMarket?{x:15,z:34.5}:{x:100,z:100},beforeAction:async()=>true});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function press(label){
  const b=[...document.querySelectorAll('dialog button')].find(el=>el.textContent===label&&!el.disabled);
  assert.ok(b,label);b.click();await settle();
}
ui.setCitizen(1);await settle();
ui.open('stall');await settle();await press('Tunjukkan lapak di Pasar Warga');
assert.equal(ui.target().location,'facility-pasar');assert.equal(ui.trackingStall,true);
atMarket=true;ui.open('stall');await settle();await press('Halaman berikutnya');
assert.match(document.querySelector('dialog').textContent,/@penjual1/);
await press('Beli satu · 35.000 koin');assert.equal(saleAttempt,null);
accepted=true;await press('Beli satu · 35.000 koin');
assert.equal(saleAttempt.offerId,18);assert.equal(saleAttempt.price,35000);
assert.match(document.querySelector('[role=status]').textContent,/sudah terjual/);
await press('Halaman sebelumnya');assert.equal(pages.at(-1),0);
ui.dispose();await win.happyDOM.close();
console.log('PASS stall route, board pagination, named seller, price confirmation and stale-offer feedback.');
