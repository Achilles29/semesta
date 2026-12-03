import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {mountCitizenEconomy} from '../game-src/citizen-economy.js';
const win=new Window({url:'http://localhost/game/'});
for(const name of ['document','sessionStorage'])globalThis[name]=win[name];
let placed=false;
let active=1,owner=null,price=45000000,revision=1,confirmed=true,loseResponse=false,entered=0;
const keys=new Set(),wallets=[0,100000000,100000000],calls=[];
globalThis.confirm=()=>confirmed;
globalThis.fetch=async(url,options)=>{
  assert.equal(new URL(url).searchParams.get('resource'),'citizen_economy');
  if(options.method==='POST'){
    const c=JSON.parse(options.body);calls.push(c);assert.equal(c.csrfToken,'csrf'+active);
    if(!keys.has(c.key)){
      keys.add(c.key);
      if(c.action==='buy'){
        assert.equal(c.unit,101);assert.equal(c.revision,revision);assert.equal(c.price,price);
        wallets[active]-=price;if(owner)wallets[owner]+=price;owner=active;price=null;revision++;
      }else if(c.action==='list'){assert.equal(owner,active);assert.equal(c.revision,revision);price=c.price;revision++;}
      else if(c.action==='enter')assert.equal(owner,active);
    }
    if(loseResponse){loseResponse=false;throw Error('Jaringan putus');}
  }
  return {ok:true,json:async()=>({citizenId:active,csrfToken:'csrf'+active,balance:wallets[active],residenceUnit:owner===active?101:0,designs:[],tasks:{unload:['Antar','pasar',250000],load:['Ambil','gudang',0],sell:['Jual','sembako',25000],seed:['Benih','agro',-15000],upgrade:['Bangun kanopi','home',-3500000]},harvestIn:null,goods:{seed:2},belongings:{starterTool:'Cangkul',plantInBag:placed?0:1,plantOnShelf:placed,constructionKits:1,project:'Rumah contoh P01',marketDeliveries:[]},history:[],flats:[{unit_no:101,revision,owner_id:owner,asking_price:price,username:owner?'warga'+owner:null}]})};
};
const nav=document.createElement('nav');document.body.append(nav);
const ui=mountCitizenEconomy({nav,apiUrl:'/api',getFacilities:()=>[{id:'hunian',x:1,z:1,front:1,depth:10}],getPosition:()=>({x:1,z:7.5}),beforeAction:async()=>true,onChange(){},onEnter:id=>{entered=id;},signal:new AbortController().signal});
const flush=()=>new Promise(r=>setImmediate(r));
async function press(label){const b=[...document.querySelectorAll('dialog button')].find(b=>b.textContent===label&&!b.disabled);assert.ok(b,label);b.click();await flush();}
async function open(){nav.firstChild.click();await flush();await press('Bursa hunian');}
assert.ok(nav.firstChild.hidden);
ui.setCitizen(active);await flush();await open();await press('Tas & mutasi');
const inventoryLines=()=>[...document.querySelectorAll('dialog article p')].map(p=>p.textContent);
assert.ok(inventoryLines().includes('Cangkul × 1'));assert.ok(inventoryLines().includes('Benih sawi × 2'));
assert.ok(inventoryLines().includes('Kit konstruksi × 1 · Antar ke Rumah contoh P01.'));
assert.deepEqual(inventoryLines().filter(line=>line.includes('Tanaman sambutan')),['Tanaman sambutan × 1']);
placed=true;await press('Perbarui tas');
assert.deepEqual(inventoryLines().filter(line=>line.includes('Tanaman sambutan')),['Tanaman sambutan · Rak rumah']);
await press('Bursa hunian');confirmed=false;await press('Beli unit');assert.equal(calls.length,0);
confirmed=true;loseResponse=true;await press('Beli unit');assert.equal(owner,1);
await press('Tutup');nav.firstChild.click();await flush();await press('Periksa transaksi');assert.equal(calls[0].key,calls[1].key);assert.equal(wallets[1],55000000);
assert.match(document.querySelector('dialog').textContent,/Kunci JR-101 diterima/);await press('Bursa hunian');document.querySelector('input').value='50000000';await press('Tawarkan unit');assert.equal(price,50000000);
active=2;ui.setCitizen(active);await flush();await open();await press('Beli unit');assert.equal(owner,2);assert.equal(wallets[1],105000000);assert.equal(wallets[2],50000000);
await press('Masuk JR-101');assert.equal(entered,101);assert.equal(document.querySelector('dialog'),null);
ui.setCitizen(0);assert.ok(nav.firstChild.hidden);ui.dispose();await win.happyDOM.close();
console.log('PASS property buyer confirmation, lost response and replay, seller price entry, purchase by second resident, unit entry.');
