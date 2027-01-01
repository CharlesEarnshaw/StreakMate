const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const section = html.slice(html.indexOf('id="missionsSection"'), html.indexOf('id="journeySection"'));
const settings = html.slice(html.indexOf('id="settingsSection"'), html.indexOf('</section>', html.indexOf('id="settingsSection"')));

test('Shop is renamed and old user-facing title is absent', () => {
  assert.match(section, /<h3>Shop<\/h3>/);
  assert.doesNotMatch(html, /Outfit Shop/);
});

test('Shop and Wardrobe have dedicated tabs outside Missions', () => {
  assert.ok(section.indexOf('id="shopSection"') > section.indexOf('id="todayMissionList"'));
  assert.ok(section.indexOf('id="wardrobeSection"') > section.indexOf('id="buyFreezeBtn"'));
  const tabs=html.split('id="bottomNavigation"')[1].split('</nav>')[0];
  assert.deepEqual(Array.from(tabs.matchAll(/data-section-target="(.*?)"/g),m=>m[1]),['home','missions','shop','wardrobe','journey']);
  const positions = [
    section.indexOf('<h3>Fixed Missions</h3>'),
    section.indexOf('<h3>Today’s Missions</h3>'),
    section.indexOf('<h3>Shop</h3>'),
    section.indexOf('<h3>Streak Freeze</h3>')
  ];
  assert.ok(positions.every(x => x >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});

test('Streak Freeze is a single product inside Shop and reuses one purchase mechanism', () => {
  assert.equal((html.match(/id="buyFreezeBtn"/g) || []).length, 1);
  assert.equal((html.match(/function purchaseStreakFreeze\(/g) || []).length, 1);
  assert.equal((html.match(/buyFreezeBtn'\)\.addEventListener\('click',purchaseStreakFreeze\)/g) || []).length, 1);
  assert.match(section, /Price: 20 Hearts/);
  assert.match(section, /id="freezeCount">0<\/span> \/ 2/);
  assert.match(html, /button\.disabled=full\|\|poor/);
});

test('Application Information card is removed while Settings entry point remains', () => {
  assert.doesNotMatch(settings, /Application information/i);
  assert.doesNotMatch(settings, /Open settings/);
  for (const id of ['nameInput','companionInput','saveSettings','exportBtn','importBtn','resetBtn']) assert.ok(settings.includes('id="'+id+'"'));
  assert.match(html, /id="exportBtn"/);
  assert.match(html, /id="importBtn"/);
  assert.match(html, /id="resetBtn"/);
});

test('Existing schema version and economy data model remain unchanged', () => {
  assert.match(html, /const SCHEMA_VERSION=4/);
  assert.match(html, /freezePurchases:\[\]/);
  assert.match(html, /protectedDates:\[\]/);
});
