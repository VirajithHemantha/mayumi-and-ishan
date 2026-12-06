// Generates the rose artwork (SVG) for the gold & white theme.
// Usage (from the project root): node scripts/generate-roses.mjs public/roses [previewDir]
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2];
const preview = process.argv[3];
fs.mkdirSync(out, { recursive: true });

// Seeded RNG so the artwork is stable between runs
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => Math.round(n * 100) / 100;

const PALETTES = {
  white: { base: '#d9bd86', mid: '#f4e9cf', tip: '#ffffff', rim: '#ffffff', shade: '#b8934c', heart: '#a27a33', edge: '#caa765' },
  gold:  { base: '#b8893a', mid: '#e7c67c', tip: '#fbefcc', rim: '#fff7df', shade: '#9a7128', heart: '#7d5a1c', edge: '#c99d4c' },
  blush: { base: '#e3c2a6', mid: '#f6e4d6', tip: '#fffaf5', rim: '#fffdf9', shade: '#c89c7c', heart: '#ad7c5c', edge: '#dcb79a' },
};

function defs(id, p) {
  return `
    <linearGradient id="${id}-petal" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${p.base}"/>
      <stop offset="0.45" stop-color="${p.mid}"/>
      <stop offset="1" stop-color="${p.tip}"/>
    </linearGradient>
    <linearGradient id="${id}-inner" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${p.heart}"/>
      <stop offset="0.6" stop-color="${p.base}"/>
      <stop offset="1" stop-color="${p.mid}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${p.shade}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${p.shade}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-sh" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.6"/>
      <feOffset dy="1.4" result="b"/>
      <feFlood flood-color="${p.heart}" flood-opacity="0.45"/>
      <feComposite in2="b" operator="in"/>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;
}

// Cupped petal pointing up; base at (0,0), tip at (0,-h)
function petalPath(w, h, wob = 0) {
  const a = w * (0.3 + wob * 0.1);
  return `M${f(-a)},0 C${f(-w * 1.05)},${f(-h * 0.25)} ${f(-w * 0.95)},${f(-h * 1.02)} ${f(-w * 0.08)},${f(-h * 0.98)}`
    + ` C${f(w * 0.05)},${f(-h * 1.08)} ${f(w * 0.2)},${f(-h * 0.96)} ${f(w * 0.3)},${f(-h * 1.0)}`
    + ` C${f(w * 1.0)},${f(-h * 1.0)} ${f(w * 1.05)},${f(-h * 0.25)} ${f(a)},0 Z`;
}
// Rolled-back rim highlight along the petal's outer edge
function rimPath(w, h) {
  return `M${f(-w * 0.78)},${f(-h * 0.7)} C${f(-w * 0.6)},${f(-h * 1.0)} ${f(w * 0.6)},${f(-h * 1.02)} ${f(w * 0.8)},${f(-h * 0.68)}`
    + ` C${f(w * 0.5)},${f(-h * 0.86)} ${f(-w * 0.5)},${f(-h * 0.86)} ${f(-w * 0.78)},${f(-h * 0.7)} Z`;
}

/** A full open rose seen from above, centred at 0,0 with radius ~100. */
function roseGroup(id, p) {
  const rings = [
    { n: 6, r: 22, w: 58, h: 82, off: 0 },
    { n: 5, r: 18, w: 50, h: 68, off: 30 },
    { n: 5, r: 12, w: 40, h: 52, off: 64 },
    { n: 4, r: 8, w: 32, h: 38, off: 15 },
    { n: 3, r: 5, w: 24, h: 26, off: 80 },
  ];
  let g = `<circle r="92" fill="url(#${id}-glow)"/>`;
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.n; i++) {
      const ang = ring.off + (360 / ring.n) * i + (rnd() - 0.5) * 12;
      const w = ring.w * (0.92 + rnd() * 0.16);
      const h = ring.h * (0.92 + rnd() * 0.14);
      const fill = ri >= 3 ? `url(#${id}-inner)` : `url(#${id}-petal)`;
      g += `<g transform="rotate(${f(ang)}) translate(0,${-ring.r * 0.2})" filter="url(#${id}-sh)">`
        + `<path d="${petalPath(w, h, rnd())}" fill="${fill}" stroke="${p.edge}" stroke-width="0.8" stroke-opacity="0.85"/>`
        + (ri < 3 ? `<path d="${rimPath(w, h)}" fill="${p.rim}" opacity="0.85"/>` : '')
        + `<path d="M0,-4 C${f(w * 0.05)},${f(-h * 0.35)} ${f(-w * 0.05)},${f(-h * 0.6)} 0,${f(-h * 0.72)}" stroke="${p.shade}" stroke-width="0.6" fill="none" opacity="0.35"/>`
        + `</g>`;
    }
  });
  // Tight spiral heart
  g += `<g filter="url(#${id}-sh)">
    <path d="M-14,4 C-16,-12 2,-20 12,-10 C20,-2 12,12 0,12 C-10,12 -12,2 -6,-4 C0,-10 8,-6 6,2 C4,7 -2,6 -2,2" fill="url(#${id}-inner)" stroke="${p.heart}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M-6,-4 C0,-10 8,-6 6,2" fill="none" stroke="${p.rim}" stroke-width="1.2" opacity="0.8"/>
  </g>`;
  return g;
}

/** Closed rose bud pointing up; base at 0,0, about 70 tall. */
function budGroup(id, p) {
  return `<g filter="url(#${id}-sh)">
    <path d="M0,0 C-22,-8 -24,-44 -4,-66 C2,-72 8,-70 10,-62 C24,-40 20,-8 0,0 Z" fill="url(#${id}-petal)" stroke="${p.edge}" stroke-width="0.8"/>
    <path d="M0,0 C-14,-10 -14,-40 4,-60 C14,-44 12,-12 0,0 Z" fill="url(#${id}-inner)" opacity="0.7"/>
    <path d="M-4,-66 C4,-58 10,-56 10,-62" fill="none" stroke="${p.rim}" stroke-width="1.6"/>
    <path d="M0,4 C-10,2 -17,-8 -18,-18 C-10,-12 -5,-8 0,-4 C5,-8 10,-12 18,-18 C17,-8 10,2 0,4 Z" fill="url(#leaf)" stroke="#8a6a24" stroke-width="0.6"/>
  </g>`;
}

const leafDefs = `
  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f3dc9a"/>
    <stop offset="0.5" stop-color="#c9a24e"/>
    <stop offset="1" stop-color="#8f6a22"/>
  </linearGradient>
  <filter id="leaf-sh" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.4"/><feOffset dy="1.2" result="b"/>
    <feFlood flood-color="#6b4f17" flood-opacity="0.3"/><feComposite in2="b" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;

/** Gilded leaf, base at 0,0 pointing up, ~60 long. */
const leaf = (s = 1) => `<g filter="url(#leaf-sh)" transform="scale(${s})">
  <path d="M0,0 C-20,-14 -18,-44 0,-62 C18,-44 20,-14 0,0 Z" fill="url(#leaf)" stroke="#8a6a24" stroke-width="0.7"/>
  <path d="M0,-2 L0,-56" stroke="#fff3cf" stroke-width="1" opacity="0.8"/>
  ${[-14, -26, -38].map((y) => `<path d="M0,${y} L-9,${y - 8} M0,${y} L9,${y - 8}" stroke="#fff3cf" stroke-width="0.6" opacity="0.6"/>`).join('')}
</g>`;

const svg = (vb, body, defsStr) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${defsStr}</defs>${body}</svg>\n`;

const allDefs = defs('w', PALETTES.white) + defs('g', PALETTES.gold) + defs('b', PALETTES.blush) + leafDefs;

// Pre-build one rose per palette and reuse with <use>
const symbols = `
  <symbol id="rose-w" viewBox="-100 -100 200 200" overflow="visible">${roseGroup('w', PALETTES.white)}</symbol>
  <symbol id="rose-g" viewBox="-100 -100 200 200" overflow="visible">${roseGroup('g', PALETTES.gold)}</symbol>
  <symbol id="rose-b" viewBox="-100 -100 200 200" overflow="visible">${roseGroup('b', PALETTES.blush)}</symbol>
  <symbol id="bud-w" viewBox="-30 -75 60 80" overflow="visible">${budGroup('w', PALETTES.white)}</symbol>
  <symbol id="bud-g" viewBox="-30 -75 60 80" overflow="visible">${budGroup('g', PALETTES.gold)}</symbol>`;

const rose = (kind, x, y, size, rot = 0) =>
  `<use href="#rose-${kind}" x="${f(x - size / 2)}" y="${f(y - size / 2)}" width="${size}" height="${size}" transform="rotate(${rot} ${x} ${y})"/>`;
const bud = (kind, x, y, size, rot = 0) =>
  `<use href="#bud-${kind}" x="${f(x - size * 0.375)}" y="${f(y - size * 0.94)}" width="${f(size * 0.75)}" height="${size}" transform="rotate(${rot} ${x} ${y})"/>`;
const leafAt = (x, y, rot, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot})">${leaf(s)}</g>`;

const files = {};

// 1) Single roses
files['rose-white.svg'] = svg('-100 -100 200 200', `<use href="#rose-w" x="-100" y="-100" width="200" height="200"/>`, allDefs + symbols);
files['rose-gold.svg'] = svg('-100 -100 200 200', `<use href="#rose-g" x="-100" y="-100" width="200" height="200"/>`, allDefs + symbols);
files['rose-blush.svg'] = svg('-100 -100 200 200', `<use href="#rose-b" x="-100" y="-100" width="200" height="200"/>`, allDefs + symbols);

// 2) Corner bouquet (top-left corner, flip with CSS for others)
files['rose-corner.svg'] = svg('0 0 320 320', [
  leafAt(150, 60, 70, 1.3), leafAt(60, 150, 160, 1.3), leafAt(200, 40, 95, 1.0), leafAt(40, 210, 175, 1.0),
  leafAt(175, 120, 120, 1.1), leafAt(120, 175, 150, 1.1),
  bud('w', 245, 40, 70, 75), bud('g', 40, 250, 70, 165),
  rose('g', 150, 70, 120, 10), rose('w', 70, 150, 120, -20),
  rose('w', 70, 70, 165, 0), rose('b', 150, 150, 95, 30),
].join(''), allDefs + symbols);

// 3) Horizontal swag / garland that tiles seamlessly (600 wide)
{
  const items = [];
  const W = 600;
  // gold ribbon line
  items.push(`<path d="M0,40 C150,130 450,130 600,40" fill="none" stroke="#d4af37" stroke-width="2.2" opacity="0.8"/>`);
  items.push(`<path d="M0,46 C150,136 450,136 600,46" fill="none" stroke="#f3e2a9" stroke-width="1.2" opacity="0.9"/>`);
  const y = (x) => { const t = x / W; return 40 + 4 * 90 * t * (1 - t) * 0.75 + 10; };
  for (const x of [50, 130, 210, 300, 390, 470, 550]) items.push(leafAt(x, y(x), (x * 37) % 360, 0.7));
  for (const x of [90, 260, 340, 510]) items.push(bud(x % 2 ? 'g' : 'w', x, y(x) + 8, 44, 180 + ((x * 13) % 40) - 20));
  items.push(rose('w', 0, 40, 100, 0), rose('w', 600, 40, 100, 0)); // seam roses
  items.push(rose('g', 170, y(170), 70, 15), rose('b', 430, y(430), 70, -15));
  items.push(rose('w', 300, y(300) + 4, 92, 25));
  files['rose-garland.svg'] = svg(`0 -15 ${W} 190`, items.join(''), allDefs + symbols);
}

// 4) Rose bed strip for section bottoms (tiles seamlessly, 800 wide)
{
  const items = [];
  const W = 800;
  for (let i = 0; i < 16; i++) items.push(leafAt(25 + i * 50, 200, -70 + (i * 47) % 140, 1.1));
  const row = [
    ['w', 0, 175, 130], ['g', 95, 190, 95], ['b', 180, 170, 115], ['w', 280, 185, 100],
    ['g', 370, 165, 125], ['w', 470, 190, 95], ['b', 560, 172, 115], ['g', 660, 188, 100],
    ['w', 745, 178, 110], ['w', 800, 175, 130],
  ];
  for (const [k, x, yy] of [['w', 50, 120], ['g', 230, 115], ['w', 420, 112], ['b', 610, 118], ['g', 700, 120]])
    items.push(bud(k, x, yy + 30, 60, ((x * 7) % 30) - 15));
  for (const [k, x, yy, s] of row) items.push(rose(k, x, yy, s, (x * 11) % 60));
  files['rose-bed.svg'] = svg(`0 80 ${W} 170`, items.join(''), allDefs + symbols);
}

// 5) Faint gold-dust background tile
files['gold-dust.svg'] = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">${
  Array.from({ length: 26 }).map(() => `<circle cx="${f(rnd() * 220)}" cy="${f(rnd() * 220)}" r="${f(0.5 + rnd() * 1.4)}" fill="#c9a54c" opacity="${f(0.12 + rnd() * 0.25)}"/>`).join('')
}</svg>\n`;

for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(out, name), content);
console.log('wrote', Object.keys(files).join(', '));

if (preview) {
  const { pathToFileURL } = await import('node:url');
  const sharp = (await import(pathToFileURL(path.resolve('node_modules/sharp/dist/index.cjs')).href)).default;
  fs.mkdirSync(preview, { recursive: true });
  for (const name of Object.keys(files)) {
    if (name === 'gold-dust.svg') continue;
    await sharp(path.join(out, name), { density: 144 })
      .flatten({ background: '#fffdf8' })
      .png()
      .toFile(path.join(preview, name.replace('.svg', '.png')));
  }
  console.log('previews in', preview);
}
