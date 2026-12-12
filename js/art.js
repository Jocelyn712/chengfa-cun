// 像素風的積木英雄、積木機器人對手、小圖示。全部是 SVG 字串。
import { PAINT } from './parts.js';

const K = '#2b2540';
const SKIN = '#f4c58f';
const px = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

// 顏色可以是一般色碼，也可以是特別顏色的名字。
export const colorOf = c => PAINT[c] || c;
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = hex => { const [r, g, b] = rgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) > 150; };
const mixWhite = (hex, f) => `#${rgb(hex).map(v => Math.round(v + (255 - v) * f).toString(16).padStart(2, '0')).join('')}`;
// 戰衣花紋用的顏色：配色跟主色夠不一樣就用配色，太像就自動換白色或深色，花紋才不會消失。
export function accentOn(c, c2) {
  if (far(c, c2)) return c2;
  return lum(c) > 0.6 ? K : '#ffffff';
}

// 7×7 的胸章圖案。
const EMB = {
  star: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  bolt: ['...###.', '..###..', '.###...', '######.', '...###.', '..###..', '.##....'],
  shield: ['#######', '#.....#', '#.###.#', '#.###.#', '.#.#.#.', '..#.#..', '...#...'],
  brick: ['.#...#.', '#######', '#######', '#######', '#######', '#######', '.......'],
  rocket: ['...#...', '..###..', '..#.#..', '..###..', '.#####.', '##.#.##', '..#.#..'],
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......'],
  moon: ['..###..', '.##....', '##.....', '##.....', '##.....', '.##....', '..###..'],
  sun: ['#..#..#', '.#####.', '.#####.', '#######', '.#####.', '.#####.', '#..#..#'],
  diamond: ['...#...', '..###..', '.##.##.', '##...##', '.##.##.', '..###..', '...#...'],
  paw: ['.#...#.', '.#.#.#.', '...#...', '.#####.', '#######', '.#####.', '.......'],
  note: ['...####', '...#..#', '...#..#', '...#..#', '.###.##', '####.##', '.##....'],
  nine: ['.#####.', '##...##', '##...##', '.######', '.....##', '##...##', '.#####.'],
  house: ['...#...', '..###..', '.#####.', '#######', '.##.##.', '.##.##.', '.#####.'],
};
function emblem(k, x, y, fill) {
  return (EMB[k] || EMB.star).map((row, r) => [...row].map((c, i) => c === '#' ? px(x + i, y + r, 1, 1, fill) : '').join('')).join('');
}

function aura(k, c) {
  if (k === 'glow') return `<circle cx="20" cy="26" r="21" fill="${c}" opacity=".25"/><circle cx="20" cy="26" r="16" fill="${c}" opacity=".2"/>`;
  if (k === 'sparkle') return [[4, 8], [34, 6], [2, 30], [36, 34], [30, 18], [6, 44]].map(([x, y]) => px(x, y - 1, 1, 3, '#ffe066') + px(x - 1, y, 3, 1, '#ffe066')).join('');
  if (k === 'fire') return `<path d="M4 50 L6 36 L10 44 L13 30 L17 42 L20 28 L23 42 L27 30 L30 44 L34 36 L36 50Z" fill="#ff922b" opacity=".85"/><path d="M8 50 L11 42 L15 47 L20 38 L25 47 L29 42 L32 50Z" fill="#ffe066"/>`;
  if (k === 'lightning') return `<path d="M3 6 l5 0 -3 7 4 0 -7 11 2 -8 -3 0Z M33 12 l5 0 -3 7 4 0 -7 11 2 -8 -3 0Z" fill="#ffe066" stroke="${K}" stroke-width=".6"/>`;
  if (k === 'rainbow') return ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'].map((col, i) => `<path d="M${2 + i * 2} 40 A${18 - i * 2} ${22 - i * 2} 0 0 1 ${38 - i * 2} 40" fill="none" stroke="${col}" stroke-width="2" opacity=".75"/>`).join('');
  return '';
}

function cape(k, c2) {
  const d = shade(c2, 0.75);
  if (k === 'short') return px(10, 19, 20, 14, d);
  if (k === 'long') return px(9, 19, 22, 24, d) + px(9, 43, 4, 2, d) + px(16, 43, 4, 2, d) + px(23, 43, 4, 2, d) + px(29, 43, 2, 2, d);
  if (k === 'jet') return px(8, 20, 5, 11, '#868e96') + px(27, 20, 5, 11, '#868e96') + px(9, 31, 3, 3, '#ff922b') + px(28, 31, 3, 3, '#ff922b') + px(10, 34, 1, 2, '#ffe066') + px(29, 34, 1, 2, '#ffe066');
  if (k === 'wings') return `<path d="M12 22 L0 14 L2 22 L0 28 L4 30 L1 36 L12 30Z M28 22 L40 14 L38 22 L40 28 L36 30 L39 36 L28 30Z" fill="${shade(c2, 1.1)}" stroke="${K}" stroke-width=".8"/>`;
  if (k === 'scarf') return px(15, 17, 10, 3, d) + px(24, 18, 4, 2, d) + px(27, 20, 5, 2, d) + px(31, 22, 4, 2, d);
  return '';
}

function body(h, c, c2) {
  const dark = shade(c, 0.78);
  let o = '';
  // 腿、腳
  o += px(13, 34, 6, 11, c) + px(21, 34, 6, 11, c) + px(19, 34, 2, 4, dark);
  o += px(12, 45, 8, 3, K) + px(20, 45, 8, 3, K);
  // 腰帶、身體、肩膀、手臂、手套
  o += px(12, 31, 16, 3, c2);
  o += px(12, 19, 16, 12, c) + px(11, 20, 18, 4, c);
  o += px(7, 20, 4, 11, c) + px(29, 20, 4, 11, c);
  o += px(7, 31, 4, 3, c2) + px(29, 31, 4, 3, c2);
  // 戰衣花紋（a：一定跟主色看得出差別的顏色）
  const s = h.suit, a = accentOn(c, c2), hi = lum(c) > 0.7 ? K : '#ffffff';
  if (s === 'bolt') o += px(13, 22, 2, 2, a) + px(15, 24, 2, 2, a) + px(13, 26, 2, 2, a) + px(15, 28, 2, 2, a) + px(14, 36, 2, 7, a) + px(24, 36, 2, 7, a);
  if (s === 'stripes') for (let y = 22; y < 31; y += 3) o += px(7, y, 4, 1, a) + px(29, y, 4, 1, a);
  if (s === 'stripes') for (let y = 36; y < 45; y += 3) o += px(13, y, 6, 1, a) + px(21, y, 6, 1, a);
  if (s === 'armor') o += px(11, 20, 4, 3, '#ffffff', ' opacity=".45"') + px(25, 20, 4, 3, '#ffffff', ' opacity=".45"') + px(13, 38, 6, 2, '#ffffff', ' opacity=".45"') + px(21, 38, 6, 2, '#ffffff', ' opacity=".45"') + px(12, 31, 16, 3, '#f5c542');
  // 星星：十字形小星星，手臂、腿、肚子都有
  if (s === 'stars') for (const [x, y] of [[8, 23], [30, 27], [14, 37], [23, 41], [13, 27], [26, 24]]) o += px(x, y + 1, 3, 1, hi) + px(x + 1, y, 1, 3, hi);
  if (s === 'grid') {
    for (let x = 12; x <= 28; x += 4) o += px(x, 19, 1, 12, hi, ' opacity=".55"') + (x < 28 ? px(x + 1, 34, 1, 11, hi, ' opacity=".55"') : '');
    for (let y = 19; y < 31; y += 4) o += px(7, y, 26, 1, hi, ' opacity=".55"');
    for (let y = 37; y < 45; y += 4) o += px(13, y, 14, 1, hi, ' opacity=".55"');
  }
  // 雙色：配色跟主色太像時，另一半改用主色的深色（深色的主色就用淺色）
  if (s === 'split') { const h2 = far(c, c2) ? c2 : lum(c) > 0.35 ? shade(c, 0.55) : mixWhite(c, 0.45); o += px(20, 19, 8, 12, h2) + px(20, 20, 9, 4, h2) + px(29, 20, 4, 11, h2) + px(21, 34, 6, 11, h2); }
  if (s === 'gold') { const g = far(c, '#f5c542') ? '#f5c542' : K; o += px(12, 19, 16, 1, g) + px(7, 30, 4, 1, g) + px(29, 30, 4, 1, g) + px(13, 44, 6, 1, g) + px(21, 44, 6, 1, g) + px(12, 31, 16, 3, g) + px(11, 20, 18, 1, g) + px(7, 20, 4, 1, g) + px(29, 20, 4, 1, g); }
  // 胸章
  o += px(16, 21, 9, 9, '#ffffff', ' opacity=".9"') + emblem(h.emblem, 17, 22, accentOn('#ffffff', c2));
  return o;
}

function head(k, c, c2) {
  let o = px(17, 17, 6, 2, SKIN);
  const face = (fill = SKIN) => px(14, 6, 12, 11, fill);
  const eyes = (fill = K) => px(17, 11, 2, 2, fill) + px(21, 11, 2, 2, fill);
  const hair = (fill = '#5a3b2e') => px(14, 5, 12, 3, fill);
  if (k === 'mask' || k === 'ears') {
    o += face(c) + px(16, 10, 3, 3, '#fff') + px(21, 10, 3, 3, '#fff') + px(16, 9, 3, 1, K) + px(21, 9, 3, 1, K);
    if (k === 'ears') o += px(14, 3, 3, 3, c) + px(23, 3, 3, 3, c) + px(15, 4, 1, 2, c2) + px(24, 4, 1, 2, c2);
  } else if (k === 'visor') {
    o += face() + hair() + px(14, 10, 12, 3, c2) + px(15, 10, 4, 1, '#fff', ' opacity=".7"') + px(18, 14, 4, 1, '#c0765a');
  } else if (k === 'horns') {
    o += face() + px(13, 4, 14, 6, c2) + px(11, 1, 2, 6, '#f1f3f5') + px(27, 1, 2, 6, '#f1f3f5') + px(13, 9, 2, 6, c2) + px(25, 9, 2, 6, c2) + eyes() + px(18, 14, 4, 1, '#c0765a');
  } else if (k === 'space') {
    o += face() + hair('#e8b04a') + eyes() + px(18, 14, 4, 1, '#c0765a') + `<circle cx="20" cy="11" r="9.5" fill="#bde7ff" opacity=".45" stroke="#fff" stroke-width="1.2"/>` + px(15, 4, 3, 2, '#fff', ' opacity=".8"');
  } else if (k === 'knight') {
    o += px(13, 5, 14, 13, '#adb5bd') + px(13, 5, 14, 2, '#dee2e6') + px(15, 10, 10, 2, K) + px(19, 13, 2, 4, K) + px(19, 1, 3, 4, c2);
  } else if (k === 'crown') {
    o += face() + hair() + eyes() + px(18, 14, 4, 1, '#c0765a') + px(14, 2, 12, 3, '#f5c542') + px(14, 0, 2, 2, '#f5c542') + px(19, 0, 2, 2, '#f5c542') + px(24, 0, 2, 2, '#f5c542') + px(19, 3, 2, 1, '#e03131');
  } else if (k === 'flame') {
    o += face() + eyes() + px(18, 14, 4, 1, '#c0765a') + `<path d="M13 8 L13 3 L15 5 L16 0 L18 4 L20 -1 L22 4 L24 0 L25 5 L27 3 L27 8Z" fill="#ff922b"/>` + px(15, 5, 10, 3, '#ffd43b');
  } else if (k === 'robo') {
    o += px(14, 6, 12, 11, '#ced4da') + px(14, 6, 12, 2, '#f1f3f5') + px(16, 10, 8, 3, K) + px(17, 11, 2, 1, '#3bc9db') + px(21, 11, 2, 1, '#3bc9db') + px(19, 2, 2, 4, '#868e96') + px(18, 1, 4, 2, '#ff6b6b') + px(17, 14, 6, 1, '#868e96');
  } else if (k === 'ninja') {
    o += face(c2) + px(14, 10, 12, 3, SKIN) + eyes() + px(26, 7, 4, 2, c2) + px(28, 9, 3, 2, c2);
  }
  return o;
}

function gadget(k, c2) {
  if (k === 'gauntlet') return px(6, 30, 6, 5, '#f5c542') + px(28, 30, 6, 5, '#f5c542') + px(6, 30, 6, 1, '#fff3bf') + px(28, 30, 6, 1, '#fff3bf');
  if (k === 'shield') return `<circle cx="7" cy="27" r="6.5" fill="${c2}" stroke="${K}" stroke-width=".8"/><circle cx="7" cy="27" r="4" fill="#fff"/><circle cx="7" cy="27" r="2" fill="${c2}"/>`;
  if (k === 'hammer') return px(31, 20, 2, 15, '#8d5a35') + px(28, 15, 8, 6, '#868e96') + px(28, 15, 8, 1, '#ced4da');
  if (k === 'rope') return px(29, 28, 5, 3, '#495057') + `<path d="M33 28 Q38 16 34 4" fill="none" stroke="#f1f3f5" stroke-width="1" stroke-dasharray="1.5 1"/>` + px(32, 2, 4, 2, '#adb5bd') + px(32, 1, 1, 2, '#adb5bd') + px(35, 1, 1, 2, '#adb5bd');
  if (k === 'sword') return px(30, 30, 4, 3, '#495057') + px(31, 12, 2, 18, '#99e9f2') + px(31.5, 12, 1, 18, '#fff') + `<rect x="30" y="11" width="4" height="20" fill="#3bc9db" opacity=".35"/>`;
  if (k === 'magnet') return px(28, 30, 8, 3, '#e03131') + px(28, 26, 3, 4, '#e03131') + px(33, 26, 3, 4, '#e03131') + px(28, 25, 3, 2, '#dee2e6') + px(33, 25, 3, 2, '#dee2e6');
  if (k === 'blaster') return px(29, 28, 9, 4, c2) + px(37, 29, 2, 2, K) + px(30, 32, 3, 3, c2) + px(30, 27, 2, 1, '#fff');
  return '';
}

export function heroSVG(h, { cls = '' } = {}) {
  const c = colorOf(h.color), c2 = colorOf(h.color2);
  return `<svg class="hero ${cls}" viewBox="-2 -2 44 52" shape-rendering="crispEdges" aria-hidden="true">${aura(h.aura, c)}${cape(h.cape, c2)}${body(h, c, c2)}${head(h.helmet, c, c2)}${gadget(h.gadget, c2)}</svg>`;
}

// 積木機器人對手：頭頂有積木凸點，胸口寫單元記號。
export function villainSVG(U, { cls = '' } = {}) {
  const c = U.color, d = shade(c, 0.7), l = shade(c, 1.25);
  let o = '';
  const boss = U.head === 'boss';
  // 腳、身體、手
  o += px(14, 40, 7, 6, d) + px(27, 40, 7, 6, d) + px(12, 45, 10, 3, K) + px(26, 45, 10, 3, K);
  o += px(10, 22, 28, 19, c) + px(10, 22, 28, 2, l) + px(10, 39, 28, 2, d);
  o += px(3, 24, 6, 12, d) + px(39, 24, 6, 12, d) + px(2, 35, 8, 5, '#868e96') + px(38, 35, 8, 5, '#868e96');
  o += `<rect x="15" y="26" width="18" height="11" rx="2" fill="#fff" stroke="${K}" stroke-width="1"/><text x="24" y="32" font-size="${U.mark.length > 2 ? 6 : 8}" font-weight="900" fill="${K}" text-anchor="middle" dominant-baseline="middle" shape-rendering="auto">${U.mark}</text>`;
  // 頭
  o += px(13, 8, 22, 14, c) + px(13, 8, 22, 2, l) + px(13, 20, 22, 2, d);
  o += px(15, 5, 5, 3, l) + px(28, 5, 5, 3, l); // 積木凸點
  if (U.head === 'antenna') o += px(23, 0, 2, 5, '#868e96') + px(21, -2, 6, 3, '#ff6b6b');
  if (U.head === 'horns' || boss) o += px(9, 2, 4, 8, '#f1f3f5') + px(35, 2, 4, 8, '#f1f3f5');
  if (U.head === 'dome') o += `<path d="M14 8 Q24 -4 34 8Z" fill="${l}"/>`;
  if (boss) o += px(16, 1, 16, 4, '#f5c542') + px(16, -1, 3, 2, '#f5c542') + px(22.5, -1, 3, 2, '#f5c542') + px(29, -1, 3, 2, '#f5c542');
  // 眼睛（生氣的斜眉）
  const eye = boss ? '#ff6b6b' : '#ffe066';
  o += px(16, 12, 6, 4, eye) + px(26, 12, 6, 4, eye) + px(18, 13, 2, 2, K) + px(28, 13, 2, 2, K);
  o += px(15, 10, 3, 1, K) + px(18, 11, 4, 1, K) + px(26, 11, 4, 1, K) + px(30, 10, 3, 1, K);
  o += px(19, 17, 10, 2, K) + px(20, 17, 2, 1, '#fff') + px(26, 17, 2, 1, '#fff');
  return `<svg class="villain ${cls}" viewBox="0 -4 48 54" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`;
}

// 積木（貨幣）
export const BRICK = `<svg class="brick" viewBox="0 0 16 14" shape-rendering="crispEdges" aria-hidden="true"><rect x="3" y="1" width="4" height="3" fill="#ff8787"/><rect x="9" y="1" width="4" height="3" fill="#ff8787"/><rect x="1" y="4" width="14" height="9" fill="#e03131"/><rect x="1" y="4" width="14" height="2" fill="#ff8787"/><rect x="1" y="12" width="14" height="1" fill="#a61e1e"/></svg>`;

export function badgeSVG(g, on) {
  return `<svg class="badge" viewBox="-30 -30 60 60" aria-hidden="true"><path d="M0 -27 L7 -20 17 -22 19 -12 27 -6 22 3 26 12 17 16 15 26 5 23 -3 28 -10 21 -20 23 -21 13 -28 6 -22 -2 -26 -11 -17 -15 -14 -24 -5 -21Z" fill="${on ? '#ffd43b' : '#e9ecef'}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><circle r="14" fill="${on ? '#fff' : '#f8f9fa'}" stroke="${K}" stroke-width="2"/><text y="6" text-anchor="middle" font-size="16" font-weight="900" fill="${on ? '#e8590c' : '#adb5bd'}">${on ? g : '？'}</text></svg>`;
}
