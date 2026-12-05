#!/usr/bin/env node
// Drive an Android app by its accessibility tree: find nodes, tap them by frame, take screenshots.
// Works with bun or node, from macOS, Linux, WSL (set ADB to Windows' adb.exe) or Windows.
//
//   android-ui.mjs shot <out.png>             screenshot (adb exec-out screencap -p)
//   android-ui.mjs nodes [query]              list nodes: id/text/desc, bounds, clickable
//   android-ui.mjs find <query>               print the first match's bounds and centre
//   android-ui.mjs tap <query> [--nth N]      tap the centre of the Nth match (default 0)
//   android-ui.mjs tapxy <x> <y>              tap a device-pixel point
//   android-ui.mjs swipe <x1> <y1> <x2> <y2> [ms]
//   android-ui.mjs wait <query> [ms]          poll until a node matches (default 10000 ms)
//   android-ui.mjs text <string>              type into the focused field
//   android-ui.mjs back | home
//
// A query matches, in order: an Exact testId (exposed as resource-id "<package>:id/<testId>"),
// then exact text, then content-description (aria-label), then a case-insensitive substring of either.
// Prefix to force one kind: "id:save", "text:Save", "desc:Close".
// Env: ADB (adb binary, default "adb"), ANDROID_SERIAL (device; passed as -s).
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const ADB = process.env.ADB || 'adb';
const serialArgs = process.env.ANDROID_SERIAL ? ['-s', process.env.ANDROID_SERIAL] : [];

function adb(args, { binary = false } = {}) {
  const r = spawnSync(ADB, [...serialArgs, ...args], { encoding: binary ? 'buffer' : 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`${ADB}: ${r.error.message} (set ADB to your adb binary)`);
  if (r.status !== 0) throw new Error(`adb ${args.join(' ')} failed: ${(binary ? r.stderr.toString() : r.stderr).trim()}`);
  return r.stdout;
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : '';
};

function dump() {
  // uiautomator writes the window hierarchy; read it back through exec-out (no file pull, works for adb.exe from WSL).
  adb(['shell', 'uiautomator', 'dump', '--compressed', '/sdcard/exact-ui.xml']);
  const xml = adb(['exec-out', 'cat', '/sdcard/exact-ui.xml']);
  const nodes = [];
  for (const m of xml.matchAll(/<node\b[^>]*>/g)) {
    const tag = m[0];
    const b = attr(tag, 'bounds').match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
    if (!b) continue;
    const [x1, y1, x2, y2] = b.slice(1).map(Number);
    const rid = attr(tag, 'resource-id');
    nodes.push({
      id: rid.includes(':id/') ? rid.split(':id/')[1] : rid,
      text: attr(tag, 'text'),
      desc: attr(tag, 'content-desc'),
      cls: attr(tag, 'class').split('.').pop(),
      clickable: attr(tag, 'clickable') === 'true',
      enabled: attr(tag, 'enabled') !== 'false',
      bounds: { x1, y1, x2, y2 },
      cx: Math.round((x1 + x2) / 2),
      cy: Math.round((y1 + y2) / 2),
    });
  }
  return nodes;
}

function match(nodes, query) {
  const [kind, value] = /^(id|text|desc):/.test(query) ? [query.split(':')[0], query.slice(query.indexOf(':') + 1)] : ['any', query];
  const visible = nodes.filter((n) => n.bounds.x2 > n.bounds.x1 && n.bounds.y2 > n.bounds.y1);
  if (kind === 'id') return visible.filter((n) => n.id === value);
  if (kind === 'text') return visible.filter((n) => n.text === value);
  if (kind === 'desc') return visible.filter((n) => n.desc === value);
  const tiers = [
    visible.filter((n) => n.id === value),
    visible.filter((n) => n.text === value),
    visible.filter((n) => n.desc === value),
    visible.filter((n) => `${n.text}\n${n.desc}`.toLowerCase().includes(value.toLowerCase())),
  ];
  return tiers.find((t) => t.length) || [];
}

const show = (n) =>
  `${n.id ? `id=${n.id} ` : ''}${n.text ? `text="${n.text}" ` : ''}${n.desc ? `desc="${n.desc}" ` : ''}[${n.bounds.x1},${n.bounds.y1}][${n.bounds.x2},${n.bounds.y2}] centre=${n.cx},${n.cy}${n.clickable ? ' clickable' : ''}${n.enabled ? '' : ' disabled'} <${n.cls}>`;

const [cmd, ...rest] = process.argv.slice(2);
try {
  switch (cmd) {
    case 'shot': {
      if (!rest[0]) throw new Error('usage: shot <out.png>');
      writeFileSync(rest[0], adb(['exec-out', 'screencap', '-p'], { binary: true }));
      console.log(rest[0]);
      break;
    }
    case 'nodes': {
      const nodes = dump();
      const list = rest[0] ? match(nodes, rest[0]) : nodes.filter((n) => n.id || n.text || n.desc);
      for (const n of list) console.log(show(n));
      break;
    }
    case 'find':
    case 'tap': {
      if (!rest[0]) throw new Error(`usage: ${cmd} <query> [--nth N]`);
      const nth = rest.includes('--nth') ? Number(rest[rest.indexOf('--nth') + 1]) : 0;
      const found = match(dump(), rest[0]);
      if (!found[nth]) throw new Error(`no node matches "${rest[0]}"${nth ? ` at index ${nth}` : ''} (try: nodes)`);
      console.log(show(found[nth]));
      if (cmd === 'tap') adb(['shell', 'input', 'tap', String(found[nth].cx), String(found[nth].cy)]);
      break;
    }
    case 'tapxy':
      adb(['shell', 'input', 'tap', rest[0], rest[1]]);
      break;
    case 'swipe':
      adb(['shell', 'input', 'swipe', ...rest.slice(0, 4), rest[4] || '300']);
      break;
    case 'wait': {
      const until = Date.now() + Number(rest[1] || 10000);
      for (;;) {
        const found = match(dump(), rest[0]);
        if (found.length) { console.log(show(found[0])); break; }
        if (Date.now() > until) throw new Error(`timed out waiting for "${rest[0]}"`);
        await new Promise((r) => setTimeout(r, 400));
      }
      break;
    }
    case 'text':
      adb(['shell', 'input', 'text', rest.join(' ').replace(/ /g, '%s')]);
      break;
    case 'back':
      adb(['shell', 'input', 'keyevent', 'KEYCODE_BACK']);
      break;
    case 'home':
      adb(['shell', 'input', 'keyevent', 'KEYCODE_HOME']);
      break;
    default:
      console.error('usage: android-ui.mjs shot|nodes|find|tap|tapxy|swipe|wait|text|back|home … (see the header)');
      process.exit(2);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
