import assert from 'node:assert/strict';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {publishGameBuild} from './publish-game-build.mjs';

const root=mkdtempSync(join(tmpdir(),'jelajah-build-')), live=join(root,'live');
const manifest=dir=>JSON.parse(readFileSync(join(dir,'.vite/manifest.json'),'utf8'));
function stage(version){
  const dir=mkdtempSync(join(root,'stage-'));
  mkdirSync(join(dir,'assets'));mkdirSync(join(dir,'.vite'));
  const name=kind=>'assets/'+kind+'-'+version+'.js';
  const next={
    'game-src/main.js':{file:name('game'),dynamicImports:['game-src/world.js']},
    'game-src/world.js':{file:name('world'),imports:['_shared']},
    '_shared':{file:'assets/shared.js'},
    'game-src/admin-main.js':{file:name('admin')},
  };
  for(const item of Object.values(next))writeFileSync(join(dir,item.file),item.file);
  writeFileSync(join(dir,'.vite/manifest.json'),JSON.stringify(next));return dir;
}
try{
  publishGameBuild(stage('a'),live);
  const broken=stage('b');rmSync(join(broken,'assets/world-b.js'));
  assert.throws(()=>publishGameBuild(broken,live),/Bundle hilang/);
  assert.equal(manifest(live)['game-src/main.js'].file,'assets/game-a.js');
  publishGameBuild(stage('b'),live);
  function checkRetained(version){
    const old=manifest(live)['previous-public-release'];
    assert.equal(old.file,'assets/game-'+version+'.js');
    assert.deepEqual(old.assets,['assets/shared.js','assets/world-'+version+'.js']);
    for(const path of [old.file,...old.assets])assert.ok(existsSync(join(live,path)));
  }
  checkRetained('a');
  assert.equal(existsSync(join(live,'assets/admin-a.js')),false);
  publishGameBuild(stage('b'),live);checkRetained('a');
  publishGameBuild(stage('c'),live);checkRetained('b');
  assert.equal(existsSync(join(live,'assets/world-a.js')),false);
  console.log('PASS incomplete build preserves live graph, latest two public releases survive, identical rebuild and retirement.');
}finally{rmSync(root,{recursive:true,force:true});}
