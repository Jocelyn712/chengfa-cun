import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ZYC, ZYW, readRun, zhuyinHTML } from '../js/zhuyin.js';
import { UNITS, BOSS } from '../js/units.js';
import { UNITS_2B } from '../js/units2b.js';
import { PARTS, MEDALS } from '../js/parts.js';

const ZY = /^˙?[ㄅ-ㄩ]{1,3}[ˊˇˋ]?$/;
const cjk = s => [...String(s)].filter(c => /[一-鿿]/.test(c));

test('注音格式正確', () => {
  for (const [c, z] of Object.entries(ZYC)) assert.match(z, ZY, c);
  for (const [w, zs] of Object.entries(ZYW)) {
    assert.equal(zs.length, w.length, w);
    zs.forEach(z => assert.match(z, ZY, w));
  }
});

test('遊戲會出現的每個國字都有注音', () => {
  const miss = new Set();
  const chk = s => cjk(s).forEach(c => { if (!ZYC[c]) miss.add(c); });
  for (const U of [...UNITS, ...UNITS_2B, BOSS]) {
    chk(U.name); chk(U.foe);
    for (const g of U.gen || []) for (const b of [1, 2, 3]) for (let i = 0; i < 300; i++) {
      const q = g({ b, state: { facts: {} } });
      chk(q.p); if (q.kind !== 'pic') q.opts.forEach(chk);
    }
  }
  for (const p of Object.values(PARTS)) { chk(p.name); Object.values(p.list).forEach(v => chk(JSON.stringify(v))); }
  MEDALS.forEach(m => chk(JSON.stringify(m)));
  for (const f of ['js/main.js', 'index.html']) chk(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, ''));
  assert.deepEqual([...miss], []);
});

test('破音字照詞唸', () => {
  assert.deepEqual(readRun('量一量'), ['ㄌㄧㄤˊ', 'ㄧ', 'ㄌㄧㄤˊ']);
  assert.deepEqual(readRun('容量'), ['ㄖㄨㄥˊ', 'ㄌㄧㄤˋ']);
  assert.deepEqual(readRun('爸爸量是'), ['ㄅㄚˋ', '˙ㄅㄚ', 'ㄌㄧㄤˊ', 'ㄕˋ']);
  assert.deepEqual(readRun('命中'), ['ㄇㄧㄥˋ', 'ㄓㄨㄥˋ']);
  assert.deepEqual(readRun('進行中'), ['ㄐㄧㄣˋ', 'ㄒㄧㄥˊ', 'ㄓㄨㄥ']);
  assert.deepEqual(readRun('數一數'), ['ㄕㄨˇ', 'ㄧ', 'ㄕㄨˇ']);
});

test('HTML：數字和符號不標，國字標', () => {
  const h = zhuyinHTML('7×8＝？是<b>');
  assert.ok(h.startsWith('7×8＝？'));
  assert.ok(h.includes('&lt;b&gt;'));
  assert.equal((h.match(/class="zc"/g) || []).length, 1);
});
