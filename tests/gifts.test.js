const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const ctx={MILESTONES:[],validDate:s=>/^2026-12-3[01]$/.test(s)};
vm.runInNewContext(html.slice(html.indexOf('// Gift rules'),html.indexOf('// End gift rules'))+
 html.slice(html.indexOf('// Affection rules.'),html.indexOf('// End affection rules')),ctx);
const date='2026-12-30',next='2026-12-31';
const fresh=hearts=>({economy:{hearts,rewards:[]},milestones:{unlockedDays:[]},checkIns:{dates:[]}});
test('Six gifts debit exact prices and add their own Affection once across reloads',()=>{
 for(const [id,cost,xp] of [['flower',5,3],['coffee',10,6],['cake',15,10],['novel',20,14],['bear',30,22],['bouquet',50,40]]){
  const d=fresh(cost);
  ctx.validateGifts(d);
  ctx.applyGift(d,id,date);
  assert.equal(d.economy.hearts,0);
  const copy=JSON.parse(JSON.stringify(d));
  ctx.validateGifts(copy);
  assert.equal(ctx.bondScore(copy,date).points,xp);
  assert.equal(ctx.bondScore(copy,next).points,xp);
 }
});
test('No partial charges for rejected gifts and limit resets by date',()=>{
 const d=fresh(20);
 for(const id of ['unknown','bear'])assert.throws(()=>ctx.applyGift(d,id,date));
 assert.deepEqual(d,fresh(20));
 for(let i=0;i<3;i++)ctx.applyGift(d,'flower',date);
 assert.throws(()=>ctx.applyGift(d,'flower',date));
 assert.equal(d.economy.hearts,5);
 ctx.applyGift(d,'flower',next);
 ctx.validateGifts(d);
 assert.equal(ctx.giftCount(d,next),1);
 assert.equal(ctx.bondScore(d,next).points,12);
});
test('Invalid backup records and inflated daily totals are rejected',()=>{
 for(const g of [{id:'x',date},{id:'bear',date:'bad'},null])assert.throws(()=>ctx.validateGifts({giftHistory:[g]}));
 assert.throws(()=>ctx.validateGifts({giftHistory:Array(4).fill({id:'novel',date})}));
 assert.throws(()=>ctx.validateGifts({extraTaps:-1}));
});
