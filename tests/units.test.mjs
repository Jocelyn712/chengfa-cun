import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS, UNITS, genQ } from '../js/units.js';
import { UNITS_2B } from '../js/units2b.js';
import { cnNum } from '../js/qkit.js';

const KINDS = new Set(['num', 'txt', 'sym', 'frac', 'pic']);

test('國字讀法', () => {
  assert.equal(cnNum(608), '六百零八');
  assert.equal(cnNum(610), '六百一十');
  assert.equal(cnNum(615), '六百一十五');
  assert.equal(cnNum(600), '六百');
  assert.equal(cnNum(1000), '一千');
});

for (const U of [...UNITS, ...UNITS_2B]) {
  test(`${U.zone}・${U.name}：每種題目都出得出來，正解對、選項不重複`, () => {
    for (const b of [1, 2, 3]) {
      for (let i = 0; i < 400; i++) {
        for (const gen of U.gen) {
          const q = gen({ b, state: { facts: {} } });
          const where = `${U.id} 第${b}場：${q.p}`;
          assert.ok(q.p && typeof q.p === 'string', where);
          assert.ok(!/undefined|NaN/.test(q.p + q.opts.join()), where);
          assert.ok(KINDS.has(q.kind), where);
          assert.ok(q.opts.length >= 2 && q.opts.length <= 4, `${where} 選項數 ${q.opts.length}`);
          assert.equal(new Set(q.opts).size, q.opts.length, `${where} 選項重複 ${q.opts}`);
          if (q.calc) {
            const v = Function(`return (${q.calc})`)();
            const shown = q.opts[0].replace(/^大約 /, '');
            assert.equal(String(v), shown, `${where} 正解 ${q.opts[0]} 應為 ${v}`);
            assert.ok(Number.isInteger(v) && v >= 0, `${where} 答案 ${v}`);
          }
        }
      }
    }
  });
}

test('二下・三位數加法：第一場只有一次進位、和不超過 999', () => {
  const add = UNITS_2B.find(u => u.id === 'u3').gen[0];
  for (let i = 0; i < 300; i++) {
    const q = add({ b: 1 });
    const [a, c] = q.calc.split('+').map(Number);
    assert.ok(a + c <= 999);
    const carry1 = a % 10 + c % 10 >= 10;
    const carry2 = Math.floor(a / 10) % 10 + Math.floor(c / 10) % 10 + (carry1 ? 1 : 0) >= 10;
    assert.equal(carry1 + carry2, 1, q.p);
  }
});

test('二下・三位數減法最多一次退位', () => {
  const sub = UNITS_2B.find(u => u.id === 'u3').gen[1];
  for (const b of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const [a, c] = sub({ b }).calc.split('-').map(Number);
    const b1 = a % 10 < c % 10;
    const b2 = Math.floor(a / 10) % 10 - (b1 ? 1 : 0) < Math.floor(c / 10) % 10;
    assert.equal(b1 + b2, 1);
    assert.ok(a > c);
  }
});

test('二下・分裝與平分都在九九範圍內', () => {
  for (const gen of UNITS_2B.find(u => u.id === 'u9').gen) for (let i = 0; i < 300; i++) {
    const q = gen({ b: 2 });
    const [t, d] = q.calc.split('/').map(Number);
    assert.equal(t % d, 0);
    assert.ok(t / d >= 2 && t / d <= 9 && d >= 2 && d <= 9);
  }
});

test('二下・日期推算：跨月只在冠軍賽出現，而且月底天數算對', () => {
  const gen = UNITS_2B.find(u => u.id === 'u8').gen[5];
  for (let i = 0; i < 500; i++) {
    const q = gen({ b: 1 });
    const [m] = q.p.match(/\d+/).map(Number);
    assert.ok(q.opts[0].startsWith(`${m} 月`), q.p + q.opts[0]);
  }
  const days = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (let i = 0; i < 500; i++) {
    const q = gen({ b: 3 });
    const [m, d, k] = q.p.match(/\d+/g).map(Number);
    const total = d + k, am = total > days[m] ? m + 1 : m, ad = total > days[m] ? total - days[m] : total;
    assert.equal(q.opts[0], `${am} 月 ${ad} 日`, q.p);
  }
});

test('乘法（一）：還沒熟的算式比較常出', () => {
  const U = UNITS.find(u => u.id === 'u7');
  const facts = {};
  for (const a of [2, 5, 4]) for (let b = 1; b <= 9; b++) facts[`${a}×${b}`] = { last: 'ok' };
  let eight = 0, keyed = 0;
  for (let i = 0; i < 3000; i++) { const k = genQ(U, 1, { facts }).key; if (k) { keyed++; if (k.startsWith('8×')) eight++; } }
  assert.ok(eight / keyed > 0.4, `還沒熟的 8 的乘法只出現 ${eight}/${keyed}`);
});

test('時間：報讀時刻的答案和鐘面一致，選項不重複', () => {
  const gen = UNITS.find(u => u.id === 'u8').gen[0];
  for (const b of [1, 2, 3]) for (let i = 0; i < 500; i++) {
    const q = gen({ b });
    const m = q.opts[0].match(/^(\d+) 點(?: (\d+) 分|整)$/);
    assert.ok(m, q.opts[0]);
    const h = +m[1], mm = +(m[2] || 0);
    assert.ok(h >= 1 && h <= 12 && mm >= 0 && mm < 60);
    if (b < 3) assert.equal(mm % 5, 0);
  }
});

test('加減：第一場不進位不退位，二位數範圍內', () => {
  const [add, sub] = UNITS.find(u => u.id === 'u2').gen;
  for (let i = 0; i < 300; i++) {
    const [a, c] = add({ b: 1 }).calc.split('+').map(Number);
    assert.ok(a % 10 + c % 10 < 10 && a + c <= 99);
    const [x, y] = sub({ b: 1 }).calc.split('-').map(Number);
    assert.ok(x % 10 >= y % 10 && x > y);
  }
});

test('魔王只從打開的單元出題', () => {
  const open = UNITS.filter(u => u.id === 'u7' || u.id === 'u1');
  for (let i = 0; i < 200; i++) {
    const q = genQ(BOSS, 1, { facts: {} }, [], open);
    assert.ok(q.key?.match(/^[2548]×/) || !q.key, q.p);
  }
});
