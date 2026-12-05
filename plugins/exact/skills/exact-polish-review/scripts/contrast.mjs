#!/usr/bin/env node
// WCAG 2.x contrast between two colours: node contrast.mjs "#5B6270" "#FFFFFF"
// Accepts #rgb, #rrggbb, #rrggbbaa (alpha is composited over the second colour, then over white).
const [fgArg, bgArg] = process.argv.slice(2);
if (!fgArg || !bgArg) {
  console.error('usage: contrast.mjs <foreground> <background>   e.g. "#5B6270" "#FFFFFF"');
  process.exit(2);
}

function parse(hex) {
  const h = hex.trim().replace(/^#/, '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(full)) throw new Error(`not a hex colour: ${hex}`);
  const n = (i) => parseInt(full.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? n(6) / 255 : 1 };
}

const over = (top, under) => ({
  r: top.r * top.a + under.r * (1 - top.a),
  g: top.g * top.a + under.g * (1 - top.a),
  b: top.b * top.a + under.b * (1 - top.a),
  a: 1,
});

function luminance({ r, g, b }) {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

try {
  const white = { r: 255, g: 255, b: 255, a: 1 };
  const bg = over(parse(bgArg), white);
  const fg = over(parse(fgArg), bg);
  const [l1, l2] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  const ratio = (l1 + 0.05) / (l2 + 0.05);
  const mark = (ok) => (ok ? 'pass' : 'fail');
  console.log(
    `${ratio.toFixed(2)}:1  AA text: ${mark(ratio >= 4.5)}  AA large/UI: ${mark(ratio >= 3)}  AAA text: ${mark(ratio >= 7)}`,
  );
} catch (e) {
  console.error(e.message);
  process.exit(2);
}
