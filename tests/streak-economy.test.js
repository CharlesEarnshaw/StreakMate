const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const app = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
function extractFunction(name) {
  const re = new RegExp(`function\\s+${name}\\s*\\([^)]*\\)\\s*\\{`);
  const match = re.exec(app);
  assert.ok(match, `function ${name} exists in application source`);
  const start = match.index;
  const open = app.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < app.length; i++) {
    if (app[i] === '{') depth++;
    else if (app[i] === '}' && --depth === 0) return app.slice(start, i + 1);
  }
  throw new Error(`Unclosed function ${name}`);
}
const functions = ['rewardMissionInstance','purchaseStreakFreeze','processMissedDates','calculate']
  .map(extractFunction).join('\n');

function makeHarness(overrides = {}) {
  const data = {
    settings: { companionName: 'Aeri' },
    dates: ['2026-12-09'],
    economy: { hearts: 0, rewards: [], freezeInventory: 0, freezePurchases: [], protectedDates: [], missedDates: [] },
    stats: { currentStreak: 0, longestStreak: 0, totalCheckedInDays: 0 },
    milestones: { unlockedDays: [] },
    ...overrides
  };
  let storageWritable = true;
  let saveSucceeds = true;
  const ctx = {
    window: { setTimeout: callback => callback() },
    data, storageWritable, storageLoadError: null,
    MILESTONES: [{day:7},{day:15},{day:30}],
    localDate: () => '2026-12-12',
    validDate: d => /^\d{4}-\d{2}-\d{2}$/.test(d),
    parseDate: d => { const [y,m,day]=d.split('-').map(Number); return new Date(y,m-1,day); },
    addDays: (d,n) => { const x=ctx.parseDate(d); x.setDate(x.getDate()+n); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; },
    diffDays: (a,b) => Math.round((ctx.parseDate(b)-ctx.parseDate(a))/86400000),
    sortedUnique: a => [...new Set(a)].sort(),
    clone: x => JSON.parse(JSON.stringify(x)),
    toast: () => {},
    renderEconomyUI: () => {},
    save: () => saveSucceeds,
    persistMutation: mutator => {
      const before = JSON.parse(JSON.stringify(data));
      try { mutator(); if (!saveSucceeds) throw new Error('save failed'); return true; }
      catch (e) { Object.assign(data, before); return false; }
    },
    setSaveSucceeds: value => { saveSucceeds = value; },
  };
  vm.createContext(ctx);
  vm.runInContext(functions, ctx);
  return ctx;
}

test('valid mission instance awards exactly 2 Hearts once', () => {
  const h = makeHarness();
  const item = {id:'instance-1', active:true, completed:true};
  assert.equal(h.rewardMissionInstance('2026-12-12', item), true);
  assert.equal(h.data.economy.hearts, 2);
  assert.equal(h.rewardMissionInstance('2026-12-12', item), false);
  assert.equal(h.data.economy.hearts, 2);
});
test('inactive mission cannot earn Hearts', () => {
  const h = makeHarness();
  assert.equal(h.rewardMissionInstance('2026-12-12', {id:'x',active:false,completed:true}), false);
  assert.equal(h.data.economy.hearts, 0);
});
test('Streak Freeze purchase succeeds at exactly 20 Hearts', () => {
  const h = makeHarness({economy:{hearts:20,rewards:[],freezeInventory:0,freezePurchases:[],protectedDates:[],missedDates:[]}});
  assert.equal(h.purchaseStreakFreeze(), true);
  assert.equal(h.data.economy.hearts, 0);
  assert.equal(h.data.economy.freezeInventory, 1);
});
test('purchase fails without enough Hearts or when inventory is full', () => {
  const poor = makeHarness();
  assert.equal(poor.purchaseStreakFreeze(), false);
  assert.equal(poor.data.economy.hearts, 0);
  const full = makeHarness({economy:{hearts:100,rewards:[],freezeInventory:2,freezePurchases:[],protectedDates:[],missedDates:[]}});
  assert.equal(full.purchaseStreakFreeze(), false);
  assert.equal(full.data.economy.hearts, 100);
});
test('two missed dates consume two Freezes once and preserve continuity', () => {
  const h = makeHarness({economy:{hearts:0,rewards:[],freezeInventory:2,freezePurchases:[],protectedDates:[],missedDates:[]}});
  assert.equal(h.processMissedDates(), true);
  assert.equal(h.data.economy.freezeInventory, 0);
  assert.deepEqual(h.data.economy.protectedDates.map(x=>x.date), ['2026-12-10','2026-12-11']);
  assert.equal(h.data.economy.missedDates.length, 0);
  h.processMissedDates();
  assert.equal(h.data.economy.protectedDates.length, 2);
  const result = h.calculate();
  assert.equal(result.streak, 3);
  assert.equal(result.total, 1);
});
test('first unprotected missed date breaks the streak; later Freeze does not repair it', () => {
  const h = makeHarness({economy:{hearts:0,rewards:[],freezeInventory:1,freezePurchases:[],protectedDates:[],missedDates:[]}});
  h.processMissedDates();
  assert.equal(h.data.economy.protectedDates[0].date, '2026-12-10');
  assert.deepEqual(h.data.economy.missedDates, ['2026-12-11']);
  assert.equal(h.calculate().streak, 0);
  assert.equal(h.data.stats.totalCheckedInDays, 1);
});
test('persistence failure rolls back Freeze consumption', () => {
  const h = makeHarness({economy:{hearts:0,rewards:[],freezeInventory:2,freezePurchases:[],protectedDates:[],missedDates:[]}});
  h.setSaveSucceeds(false);
  assert.equal(h.processMissedDates(), false);
  assert.equal(h.data.economy.freezeInventory, 2);
  assert.equal(h.data.economy.protectedDates.length, 0);
});
