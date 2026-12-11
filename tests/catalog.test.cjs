const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'extensions', 'musickioku.personal.flac');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const code = fs.readFileSync(path.join(dir, manifest.main), 'utf8');
const track = {title:'夏の雪',artist:'krage',durationMs:200000,isrc:'JPABC2600001'};
const item = {...track,url:'https://music.example.invalid/song.flac',codec:'flac'};
function run(tracks, query=track, config='https://music.example.invalid/catalog.json', fail=false) {
  let fn; let requests=0;
  vm.runInNewContext(code,{myspoti:{
    provide(hook,handler){assert.equal(hook,'audio.source');fn=handler;},
    settings:{get(){return config;}},
    http:{get(){requests++;if(fail)throw Error('offline');return {ok:true,json:()=>({tracks})};}}
  }});
  return {result:fn(query),requests};
}
test('registry matches manifest',()=>{
  const store=JSON.parse(fs.readFileSync(path.join(root,'store.json'),'utf8'));
  const entry=store.extensions[0];
  for(const k of ['id','name','version','provides'])assert.deepEqual(entry[k],manifest[k]);
  for(const f of ['manifest.json','main.js'])assert.ok(entry.files[f].endsWith('/'+manifest.id+'/'+f));
});
test('exact ISRC yields FLAC descriptor',()=>{
  const x=run([item]);assert.equal(x.result.url,item.url);assert.equal(x.result.lossless,true);assert.equal(x.requests,1);
});
test('strict Unicode metadata fallback',()=>{
  assert.equal(run([{...item,isrc:''}],{...track,isrc:null}).result.url,item.url);
});
test('wrong ISRC, duplicate, duration, codec and origin rejected',()=>{
  for(const list of [[{...item,isrc:'JPABC2600002'}],[item,item],[{...item,durationMs:190000}],[{...item,codec:'mp3'}],[{...item,url:'https://elsewhere.example.invalid/song.flac'}],[{...item,url:'https://music.example.invalid@elsewhere.example.invalid/song.flac'}]])assert.equal(run(list).result,null);
});
test('unconfigured or unavailable catalog fails closed',()=>{
  assert.equal(run([item],track,'').requests,0);
  assert.equal(run([item],track,'http://music.example.invalid/catalog.json').requests,0);
  assert.equal(run([item],track,'https://music.example.invalid/catalog.json',true).result,null);
});
test('oversized catalog rejected',()=>assert.equal(run(Array(1001).fill(item)).result,null));
