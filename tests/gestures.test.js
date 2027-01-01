const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
const ctx={};
vm.runInNewContext(html.slice(html.indexOf('// Gesture geometry'),html.indexOf('// End gesture geometry'))+';globalThis.map=faceMap;',ctx);
test('All portraits have individual eye coordinates, seven closed-eye images work offline',()=>{
 const files=['characters/poses','characters/milestones','outfits'].flatMap(folder=>fs.readdirSync(path.join(root,'assets',folder)).map(n=>'assets/'+folder+'/'+n));
 assert.equal(files.length,66);
 for(const file of files){
  assert.ok(ctx.map[file],file);
  const rect={left:30,top:100,width:370,height:240};
  const f=ctx.portraitGeometry(rect,768,1024,file);
  assert.ok(f.x>125&&f.x<305&&f.y>100&&f.y<220);
  assert.equal(ctx.touchZone(f,f.x,f.y),'face');
  assert.equal(ctx.touchZone(f,f.x,f.y-f.r*.8),'head');
  assert.equal(ctx.touchZone(f,33,110),'tap');
  if(file.includes('/poses/')){
   const rest=file.replace('poses/pose','motion/rest');
   assert.ok(fs.statSync(path.join(root,rest)).size>0);
   assert.ok(sw.includes(rest));
  }
 }
});
test('Letterboxing is accounted for in portrait layout',()=>{
 const f=ctx.portraitGeometry({left:0,top:0,width:101,height:334},101,134,'assets/characters/poses/pose-01.webp');
 assert.equal(f.x,46);assert.equal(f.y,126);
});
test('Vertical scroll and accidental drags cancel before hold detection',()=>{
 const g=ctx.gestureKind;
 assert.equal(g('face',1,1,599),'face');
 assert.equal(g('head',-22,4,200),'stroke');
 assert.equal(g('head',20,1,900),'stroke');
 assert.equal(g('tap',1,0,600),'hold');
 assert.equal(g('head',1,30,900),'cancel');
 assert.equal(g('tap',30,2,60),'cancel');
});
