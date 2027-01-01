const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const script = html.match(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/i)[1];

function extractFunction(name) {
  const start = script.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `missing function ${name}`);
  let brace = script.indexOf('{', start), depth = 0, quote = null, escaped = false;
  for (let i = brace; i < script.length; i++) {
    const c = script[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return script.slice(start, i + 1);
  }
  throw new Error(`could not extract ${name}`);
}

const isoWeekKey = extractFunction('isoWeekKey');
const ensureWeeklyOutfitSlots = extractFunction('ensureWeeklyOutfitSlots');

test('weekly key follows Monday-based ISO calendar weeks', () => {
  const context = vm.createContext({});
  vm.runInContext(`${isoWeekKey};`, context);
  const fn = vm.runInContext('isoWeekKey', context);
  assert.equal(fn(new Date(2026, 11, 14)), '2026-W51');
  assert.equal(fn(new Date(2026, 11, 13)), '2026-W50');
});

test('weekly rotation assigns exactly three distinct catalog outfits and keeps them stable on reload', () => {
  const catalog = Array.from({length:18}, (_,i)=>({outfitId:`outfit-${String(i+1).padStart(2,'0')}`,isAvailable:true}));
  const context = vm.createContext({
    data: { outfits: { catalog: [], listings: [], owned: [], equippedOutfitId: null, purchases: [] } },
    OUTFIT_CATALOG: catalog,
    outfitDefinition: id => context.data.outfits.catalog.find(x=>x.outfitId===id)||null,
    Math: Object.assign(Object.create(Math), {random:()=>0.25})
  });
  vm.runInContext(`${isoWeekKey}; ${ensureWeeklyOutfitSlots};`, context);
  context.Date = class extends Date { constructor(...args) { super(...(args.length ? args : ['2026-12-14T12:00:00'])); } };
  const fn = vm.runInContext('ensureWeeklyOutfitSlots', context);
  fn();
  const first = context.data.outfits.listings.map(x=>x.outfitId);
  assert.equal(first.length,3);
  assert.equal(new Set(first).size,3);
  fn();
  assert.deepEqual(context.data.outfits.listings.map(x=>x.outfitId),first);
});

test('a new week creates three new slots and avoids repeating the immediately previous week when possible', () => {
  const catalog = Array.from({length:18}, (_,i)=>({outfitId:`outfit-${String(i+1).padStart(2,'0')}`,isAvailable:true}));
  const context = vm.createContext({
    data: { outfits: { catalog: [], listings: [], owned: [], equippedOutfitId: null, purchases: [] } },
    OUTFIT_CATALOG: catalog,
    outfitDefinition: id => context.data.outfits.catalog.find(x=>x.outfitId===id)||null,
    Math: Object.assign(Object.create(Math), {random:()=>0.1})
  });
  vm.runInContext(`${isoWeekKey}; ${ensureWeeklyOutfitSlots};`, context);
  context.Date = class extends Date { constructor(...args) { super(...(args.length ? args : ['2026-12-14T12:00:00'])); } };
  const fn = vm.runInContext('ensureWeeklyOutfitSlots', context);
  fn();
  const previous = new Set(context.data.outfits.listings.map(x=>x.outfitId));
  context.Date = class extends Date { constructor(...args) { super(...(args.length ? args : ['2026-12-21T12:00:00'])); } };
  fn();
  const current = context.data.outfits.listings.filter(x=>x.availabilityWeek==='2026-W52');
  assert.equal(current.length,3);
  assert.equal(new Set(current.map(x=>x.outfitId)).size,3);
  assert.ok(current.every(x=>!previous.has(x.outfitId)));
});
