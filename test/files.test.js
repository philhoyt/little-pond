// Run with: node test/files.test.js
// Checks the things that have to match across files: fish and their art, and the offline file list.
const assert = require('assert'), fs = require('fs'), path = require('path'), E = require('../public/engine.js');
const pub = path.join(__dirname, '..', 'public'), read = f => fs.readFileSync(path.join(pub, f), 'utf8');

// Every fish has art in index.html, and there is no art without a fish.
const page = read('index.html'), from = page.indexOf('const LOOK = {'), to = page.indexOf('};', from);
assert(from > 0 && to > from, 'could not find the LOOK table in index.html');
const LOOK = new Function('return ' + page.slice(from + 'const LOOK = '.length, to + 1))();
for (const f of E.FISH) assert(LOOK[f.id], f.name + ' (' + f.id + ') has no art in LOOK');
for (const id in LOOK) { assert(E.BY[id], id + ' has art but is not a fish'); assert.strictEqual(LOOK[id].length, 8, id + ' art needs eight parts'); for (const i of [0, 1, 2, 6]) assert(/^#[0-9a-f]{6}$/.test(LOOK[id][i]), id + ' has a bad color'); }

// Every file the service worker saves for offline play exists, and every sound is on its list.
const sw = read('sw.js'), line = sw.split('\n').find(l => l.startsWith('const FILES = '));
assert(line, 'could not find FILES in sw.js');
const FILES = new Function(line + ' return FILES;')();
for (const f of FILES) if (f !== './') assert(fs.existsSync(path.join(pub, f)), 'sw.js lists ' + f + ' but it is not in public/');
for (const f of fs.readdirSync(path.join(pub, 'snd'))) if (f.endsWith('.mp3')) assert(FILES.includes('snd/' + f), 'snd/' + f + ' is not in the sw.js list, so it would be missing offline');
for (const f of ['engine.js', 'font.woff2', 'manifest.webmanifest']) assert(FILES.includes(f), f + ' is not in the sw.js list');
for (const i of JSON.parse(read('manifest.webmanifest')).icons) assert(FILES.includes(i.src), i.src + ' is not in the sw.js list');
console.log('ok');
