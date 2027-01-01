const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const ctx={MILESTONES:[{day:7},{day:15}]};
vm.runInNewContext(html.slice(html.indexOf('// Affection rules.'),html.indexOf('// End affection rules')),ctx);
const day='2026-12-30',next='2026-12-31';
function history(){return {economy:{rewards:[]},checkIns:{dates:[]},milestones:{unlockedDays:[]}}}
test('Old saves get check-ins, capped mission credit and unlocked milestones exactly once',()=>{
 const d=history();
 d.economy.rewards=Array.from({length:9},()=>({date:day}));
 d.checkIns.dates=[day];
 d.milestones.unlockedDays=[7];
 for(let i=0;i<2;i++)assert.equal(ctx.bondScore(d,day).points,30);
 d.companionDays={[day]:3,[next]:0};
 d.economy.rewards.push({date:next});
 const b=ctx.bondScore(d,next);
 assert.equal(b.points,38);assert.equal(b.taps,0);assert.equal(b.missions,1);
});
test('Seven levels start exactly at the specified totals',()=>{
 [0,100,300,600,1000,1500,2500].forEach((n,i)=>{
  const d=history();
  d.economy.rewards=Array.from({length:n},(_,j)=>({date:String(j)}));
  assert.equal(ctx.bondScore(d,day).level,i+1);
  if(n){d.economy.rewards.pop();assert.equal(ctx.bondScore(d,day).level,i)}
 });
});
test('All nine moods, night boundaries and precedence',()=>{
 for(const [expected,opts] of Object.entries({
  Relaxed:{hour:22},Sleepy:{hour:23},Happy:{ready:true},Motivated:{hour:5},Affectionate:{level:5},
  Playful:{play:true,done:true},Excited:{done:true,special:true,hour:23},Supportive:{missed:true},
  'Missing You':{away:3,missed:true}
 }))assert.equal(ctx.chooseMood({hour:15,...opts}),expected);
 assert.equal(ctx.chooseMood({hour:4}),'Sleepy');
});
