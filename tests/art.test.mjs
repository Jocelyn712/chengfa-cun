import test from 'node:test';
import assert from 'node:assert/strict';
import { accentOn, colorOf, heroSVG } from '../js/art.js';
import { BASE_COLORS, PAINT, PARTS, DEFAULTS } from '../js/parts.js';

const COLORS = [...Object.values(BASE_COLORS), ...Object.keys(PAINT)].map(colorOf);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => rgb(a).reduce((s, v, i) => s + Math.abs(v - rgb(b)[i]), 0);

test('戰衣花紋的顏色一定跟主色看得出差別（主色配色同色也一樣）', () => {
  for (const c of COLORS) for (const c2 of COLORS) assert.ok(dist(c, accentOn(c, c2)) > 150, `${c}/${c2}`);
});

test('主色配色同色時，每件戰衣畫出來都不一樣', () => {
  for (const c of COLORS) {
    const seen = new Map();
    for (const k of Object.keys(PARTS.suit.list)) {
      const svg = heroSVG({ ...DEFAULTS, color: c, color2: c, suit: k });
      // 拿掉跟主色同色的方塊，剩下的就是看得到的花紋
      const visible = svg.replace(new RegExp(`<rect [^>]*fill="${c}"[^>]*/>`, 'g'), '');
      assert.ok(!seen.has(visible), `${c}：${PARTS.suit.list[k]} 跟 ${seen.get(visible)} 一樣`);
      seen.set(visible, PARTS.suit.list[k]);
    }
  }
});
