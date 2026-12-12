import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COINS, OLD_VILLAGE_KEY, STORAGE_KEY, WIN_AGAIN, WIN_FIRST, backupCode, bossOpen, buy, charge, claimGift,
  finishBattle, freshState, isSOS, load, newBattle, rightPick, restoreCode, save, takeRedo, wrongPick,
} from '../js/model.js';
import { REWARD, SHOP } from '../js/parts.js';
import { UNITS } from '../js/units.js';

const memory = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m };
};
const U = UNITS[0];
const q = (p = '2×3＝？', key = '2×3') => ({ p, key, opts: ['6'] });

test('一次答對打 1 點、拿 5 塊；答錯後才答對拿 1 塊並排進再挑戰', () => {
  const s = freshState(), B = newBattle(s, U, 1);
  B.q = q();
  let r = rightPick(s, B);
  assert.deepEqual([r.dmg, r.coins, B.hp], [1, COINS.first, 4]);
  B.q = q('2×4＝？', '2×4'); B.miss = 0;
  wrongPick(s, B);
  r = rightPick(s, B);
  assert.deepEqual([r.dmg, r.coins, B.hp, B.redo.length], [0, COINS.after, 4, 1]);
  assert.equal(s.facts['2×4'].last, 'miss');
  assert.equal(s.bricks, COINS.first + COINS.after);
});

test('還有再挑戰沒做，機器人撐在 1 點；再挑戰題一定會出', () => {
  const s = freshState(), B = newBattle(s, U, 1);
  B.hp = 1;
  B.redo.push(q());
  B.q = q('2×9＝？', '2×9'); B.miss = 0;
  const r = rightPick(s, B);
  assert.ok(r.held);
  assert.equal(B.hp, 1);
  const next = takeRedo(B, () => 0.99);
  assert.equal(next.re, true);
  B.q = next; B.miss = 0;
  const r2 = rightPick(s, B);
  assert.equal(r2.coins, COINS.redo);
  assert.equal(B.hp, 0);
});

test('蓄力 80% 以上第一擊兩倍', () => {
  const s = freshState(), B = newBattle(s, U, 2);
  assert.equal(charge(B, 85), 1);
  B.q = q();
  assert.equal(rightPick(s, B).dmg, 2);
  B.q = q('2×5＝？', '2×5'); B.miss = 0;
  assert.equal(rightPick(s, B).dmg, 1);
});

test('第一次打贏給零件和 20/30/40 塊，再打給 10 塊', () => {
  const s = freshState();
  for (const b of [1, 2, 3]) {
    const B = newBattle(s, U, b);
    const r = finishBattle(s, B);
    assert.deepEqual(r.part, REWARD[U.id][b - 1]);
    assert.equal(r.bonus, WIN_FIRST[b - 1]);
    assert.ok(s.owned[r.part[0]].includes(r.part[1]));
  }
  const again = finishBattle(s, newBattle(s, U, 1));
  assert.equal(again.part, null);
  assert.equal(again.bonus, WIN_AGAIN);
});

test('33 個獎勵零件都不一樣，商店的不在獎勵裡', () => {
  const all = Object.values(REWARD).flat().map(([t, k]) => `${t}.${k}`);
  assert.equal(all.length, 33);
  assert.equal(new Set(all).size, 33);
  for (const [t, k] of SHOP) assert.ok(!all.includes(`${t}.${k}`));
});

test('商店：積木夠才買得到', () => {
  const s = freshState();
  const [t, k, price] = SHOP[0];
  assert.equal(buy(s, t, k), false);
  s.bricks = price;
  assert.equal(buy(s, t, k), true);
  assert.equal(s.bricks, 0);
  assert.equal(buy(s, t, k), false);
});

test('求救：打過、沒全破、3 天沒回去；答對一題解除並多給 10 塊', () => {
  const s = freshState();
  s.visited[U.id] = '2026-12-01';
  assert.equal(isSOS(s, U, new Date('2026-12-03T10:00:00')), false);
  assert.equal(isSOS(s, U, new Date('2026-12-04T10:00:00')), true);
  const B = newBattle(s, U, 1, new Date('2026-12-04T10:00:00'));
  B.q = q();
  const r = rightPick(s, B, new Date('2026-12-04T10:00:00'));
  assert.equal(r.sos, 10);
  assert.equal(isSOS(s, U, new Date('2026-12-04T11:00:00')), false);
  s.wins[U.id] = [1, 1, 1];
  s.visited[U.id] = '2026-11-01';
  assert.equal(isSOS(s, U, new Date('2026-12-04T10:00:00')), false);
});

test('魔王：打開的單元全部打贏冠軍賽才出現', () => {
  const s = freshState();
  s.upto = 2;
  s.wins.u1 = [1, 1, 1];
  assert.equal(bossOpen(s), false);
  s.wins.u2 = [1, 1, 1];
  assert.equal(bossOpen(s), true);
  s.upto = 3;
  assert.equal(bossOpen(s), false);
});

test('乘法村的進度轉過來：熟的九九、禮物積木、胸章，舊存檔不動', () => {
  const old = { version: 2, levels: { 2: 3, 3: 1 }, records: { '2×3': { independent: 1, supported: 0, explored: 0, last: 'independent' }, '6×7': { independent: 0, supported: 1, explored: 0, last: 'supported' } } };
  const st = memory({ [OLD_VILLAGE_KEY]: JSON.stringify(old) });
  const s = load(st);
  assert.equal(s.facts['2×3'].last, 'ok');
  assert.equal(s.facts['6×7'].last, 'miss');
  assert.ok(s.owned.emblem.includes('house'));
  assert.equal(s.gift.bricks, 30 + 2 + 4 * 5);
  assert.equal(claimGift(s), 52);
  assert.equal(s.bricks, 52);
  save(st, s);
  assert.ok(st.m.get(STORAGE_KEY));
  assert.equal(st.m.get(OLD_VILLAGE_KEY), JSON.stringify(old));
  assert.equal(load(st).gift, null);
});

test('備份碼來回（含中文名字）', () => {
  const s = freshState();
  s.name = '閃電俠客';
  s.bricks = 123;
  const back = restoreCode(backupCode(s));
  assert.equal(back.name, '閃電俠客');
  assert.equal(back.bricks, 123);
  assert.equal(restoreCode('亂打的'), null);
});
