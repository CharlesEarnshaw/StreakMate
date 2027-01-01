const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname, '..', file));
const sw = read('service-worker.js').toString();
const html = read('index.html').toString();
const vm = require('node:vm');

test('Each pose has a looping WebP with timed blink frames and a matching offline wink', () => {
 for(let i=1;i<=7;i++){
  const base='assets/characters/motion/';
  const idle=base+'pose-0'+i+'.webp',wink=base+'wink-0'+i+'.webp';
  const bytes=read(idle);
  const delays=[];
  for(let offset=12;offset+8<=bytes.length;){
   const type=bytes.toString('ascii',offset,offset+4);
   const size=bytes.readUInt32LE(offset+4);
   if(type==='ANIM')assert.equal(bytes.readUInt16LE(offset+12),0);
   if(type==='ANMF')delays.push(bytes.readUIntLE(offset+20,3));
   offset+=8+size+(size%2);
  }
  assert.equal(delays.length,4);
  assert.ok(delays[0]>=3000&&delays.slice(1).every(d=>d>0&&d<200));
  assert.equal(read(wink).toString('ascii',8,12),'WEBP');
  for(const file of [idle,wink])assert.ok(sw.includes("'./"+file+"'"));
 }
});
test('Motion respects system and user preferences and never overrides a special look',()=>{
 const ctx={data:{settings:{}},reducedMotion:{matches:false}};
 vm.runInNewContext(html.slice(html.indexOf('const REGULAR_POSES='),html.indexOf('function characterImageForStreak'))+
 html.slice(html.indexOf('function motionEnabled()'),html.indexOf('function restPortrait()')),ctx);
 assert.ok(ctx.motionEnabled());
 ctx.reducedMotion.matches=true;
 assert.equal(ctx.motionEnabled(),false);
 ctx.reducedMotion.matches=false;
 ctx.data.settings.motion=false;
 assert.equal(ctx.motionEnabled(),false);
 assert.equal(ctx.poseMotion('assets/outfits/Crimson.webp'),null);
 assert.equal(ctx.poseMotion('assets/characters/milestones/day-07.webp'),null);
 assert.equal(ctx.poseMotion('assets/characters/poses/pose-02.webp').wink,'assets/characters/motion/wink-02.webp');
});
