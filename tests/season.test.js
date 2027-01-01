const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p));
const html=read('index.html').toString();
const ctx={localDate:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
vm.runInNewContext(html.slice(html.indexOf('// Seasonal collections'),html.indexOf('// End seasonal collections')),ctx);
const fresh=()=>({checkIns:{dates:[]},economy:{hearts:15},outfits:{catalog:[],owned:[]}});
test('Four seasonal intervals across New Year and leap day',()=>{
 for(const [day,start,end] of [
 ['2026-12-31','2026-12-01','2027-02-28'],['2027-01-01','2026-12-01','2027-02-28'],
 ['2028-02-29','2027-12-01','2028-02-29'],['2028-03-01','2028-03-01','2028-05-31'],
 ['2028-06-01','2028-06-01','2028-08-31'],['2028-11-30','2028-09-01','2028-11-30']]){
  const ev=ctx.seasonFor(day);assert.equal(ev.start,start);assert.equal(ev.end,end);
 }
});
test('Non-consecutive check-ins count once and ownership survives a new season',()=>{
 const d=fresh();d.checkIns.dates=['2026-11-29','2026-12-01','2026-12-10','2027-02-22','2027-04-01'];
 assert.equal(ctx.awardSeason(d,'2026-12-28','2026-W53').length,0);
 assert.equal(ctx.awardSeason(d,'2027-02-22','2027-W08').length,1);
 assert.equal(ctx.awardSeason(d,'2027-02-22','2027-W08').length,0);
 assert.equal(ctx.seasonProgress(d,'2027-03-01').count,0);
 assert.equal(d.outfits.owned.length,1);assert.equal(d.economy.hearts,15);
 assert.equal(d.outfits.catalog[0].isAvailable,false);
});
test('All 52 looks are reachable and distinct across weekly and event collections',()=>{
 const seen=new Set(vm.runInNewContext(html.match(/const OUTFIT_CATALOG = (\[[\s\S]*?\]);/)[1]).map(x=>x.imagePath));
 for(const m of ['01','04','07','10']){
  const ev=ctx.seasonProgress(fresh(),'2027-'+m+'-01');
  for(const item of ev.items){
   assert.ok(!seen.has(item.imagePath));seen.add(item.imagePath);
   assert.ok(read(item.imagePath).length);assert.ok(read(item.thumbnailPath).length);
  }
 }
 assert.equal(seen.size,52);
});
test('59 on-demand WebP loops have 16 frames and paired eye anchors',()=>{
 const eyes=JSON.parse(html.split('const eyePairs=')[1].split(';')[0]);
 assert.equal(Object.keys(eyes).length,59);
 for(const [file,coords] of Object.entries(eyes)){
  assert.equal(coords.length,4);
  const buf=read('assets/live/'+path.basename(file));
  let frames=0;
  for(let p=12;p<buf.length;){
   const size=buf.readUInt32LE(p+4);
   if(buf.toString('ascii',p,p+4)==='ANMF')frames++;
   p+=8+size+(size%2);
  }
  assert.equal(frames,16,file);
 }
 assert.ok(!read('service-worker.js').toString().split("self.addEventListener('install'")[0].includes('assets/live/'));
});
