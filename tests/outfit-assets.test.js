const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');

function readCatalog() {
  const match = html.match(/const OUTFIT_CATALOG = (\[[\s\S]*?\]);/);
  assert.ok(match, 'OUTFIT_CATALOG declaration exists');
  return vm.runInNewContext(match[1]);
}

test('catalog contains the three original outfits and all fifteen new outfits', () => {
  const catalog = readCatalog();
  assert.equal(catalog.length, 18);
  assert.deepEqual(Array.from(catalog.slice(0, 3), x => x.outfitName), ['Sleepy', 'Nerd', 'Nurse']);
  assert.deepEqual(Array.from(catalog.slice(3), x => x.outfitName), [
    'Frostveil','Hexen','Crimson','Jade Phoenix','Apricot Bloom',
    'Peony Waltz','Sakura Veil','Holly Bells','Snowfall','Sugar Belle',
    'Autumn Muse','Amber Rose','Azure Tide','Bluebell','Blush Dream'
  ]);
  assert.ok(catalog.every(x => x.price === 30 && x.isAvailable === true));
  assert.equal(new Set(catalog.map(x => x.outfitId)).size, 18);
});

test('all catalog looks have smaller precached thumbnails and on-demand originals', () => {
  const catalog = readCatalog();
  for (const item of catalog) {
    const relative = item.imagePath;
    assert.ok(fs.statSync(path.join(root, relative)).size > 0, `${relative} exists`);
    assert.ok(fs.statSync(path.join(root,item.thumbnailPath)).size < fs.statSync(path.join(root,relative)).size);
    assert.ok(!sw.includes("'./"+relative+"'"));
    assert.ok(sw.includes(`'./${item.thumbnailPath}'`), `${relative} is precached`);
  }
  assert.match(sw, /streakmate-shell-v5\.6\.0/);
});

test('new outfits use stable IDs and unique artwork paths', () => {
  const catalog = readCatalog().slice(3);
  assert.ok(catalog.every(x => /^outfit-\d{2}$/.test(x.outfitId)));
  assert.equal(new Set(catalog.map(x => x.imagePath)).size, 15);
});

test('All bundled outfits have offline thumbnails with no full-size outfit in the install list', () => {
  const files = fs.readdirSync(path.join(root,'assets/outfits'));
  const install = sw.split("self.addEventListener('install'")[0];
  assert.ok(!install.includes('assets/outfits/'));
  for (const file of files) {
    assert.ok(install.includes('assets/thumbs/'+file));
    assert.ok(fs.statSync(path.join(root,'assets/thumbs',file)).size > 0);
  }
});
