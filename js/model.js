// 存檔、獎勵規則、求救信號、備份碼。不碰畫面，可以在 node 裡測試。
import { DEFAULTS, MEDALS, PARTS, REWARD, SHOP } from './parts.js';
import { BOSS, UNITS } from './units.js';

export const STORAGE_KEY = 'kaimath-hero-v1';
export const OLD_VILLAGE_KEY = 'kaimath-village-v1';
const BACKUP_PREFIX = 'KAIHERO1:';
export const VERSION = 1;

// 獎勵規則（參考「數字陀螺對決」，加上乘法村驗證過的「沒熟的題目永遠給滿額」）。
export const HP = [5, 7, 9];          // 熱身賽、正式賽、冠軍賽，對手的能量
export const BOSS_EXTRA = 3;
export const COINS = { first: 5, redo: 4, after: 1 }; // 一次答對、再挑戰答對、答錯後才答對
export const WIN_FIRST = [20, 30, 40];
export const WIN_AGAIN = 10;
export const SOS_DAYS = 3;
export const SOS_BONUS = 10;
export const CHARGE_DOUBLE = 80;      // 蓄力條到 80% 以上，第一擊兩倍

export function freshState() {
  return {
    version: VERSION,
    created: false,
    name: '',
    hero: { ...DEFAULTS, color: '#e03131', color2: '#1c7ed6' },
    owned: Object.fromEntries(Object.entries(DEFAULTS).map(([t, k]) => [t, [k]]).concat([['paint', []]])),
    bricks: 0,
    wins: {},
    st: { ok: 0, combo: 0, best: 0, perfect: 0, battles: 0 },
    facts: {},        // 九九每一句：{ ok, miss, last: 'ok' | 'miss' }
    stats: {},        // 每個單元：{ ok, miss }
    wrong: {},        // 答錯過的題目文字 → 次數（家長頁看）
    upto: 10,         // 二上開放到第幾單元（學校教到哪裡）
    visited: {},      // 每個對手上次打是哪一天，用來算求救信號
    medals: {},
    gift: null,       // 乘法村轉過來的禮物，還沒領就留著
    backupAt: null,
  };
}

export function revive(saved) {
  if (!saved || saved.version !== VERSION) return null;
  const base = freshState();
  const s = { ...base, ...saved };
  s.hero = { ...base.hero, ...saved.hero };
  s.owned = { ...base.owned, ...saved.owned };
  s.st = { ...base.st, ...saved.st };
  return s;
}

export function load(storage) {
  let s = null;
  try { s = revive(JSON.parse(storage.getItem(STORAGE_KEY) || 'null')); } catch { s = null; }
  if (s) return s;
  s = freshState();
  try {
    const old = JSON.parse(storage.getItem(OLD_VILLAGE_KEY) || 'null');
    if (old) fromVillage(s, old);
  } catch { /* 舊存檔壞了就不轉 */ }
  return s;
}

export function save(storage, s) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* 空間滿了也不要讓遊戲壞掉 */ }
}

// 乘法村的進度不丟：自己答對過的九九算熟了，蓋的房子換成積木，再送一個「乘法村」胸章。
// 舊存檔本身不動，想回頭看還在。
export function fromVillage(s, old) {
  let mastered = 0;
  for (const [key, e] of Object.entries(old.records || {})) {
    if (!/^\d×\d$/.test(key)) continue;
    const tried = (e.independent || 0) + (e.supported || 0) + (e.explored || 0) > 0;
    if (!tried) continue;
    const ok = e.last === 'independent';
    s.facts[key] = { ok: ok ? 1 : 0, miss: ok ? 0 : 1, last: ok ? 'ok' : 'miss' };
    if (ok) mastered++;
  }
  const levels = Object.values(old.levels || {}).reduce((a, n) => a + (Number(n) || 0), 0);
  s.gift = { bricks: 30 + mastered * 2 + levels * 5, mastered, levels };
  if (!s.owned.emblem.includes('house')) s.owned.emblem.push('house');
  return s;
}

export function claimGift(s) {
  if (!s.gift) return 0;
  const n = s.gift.bricks;
  s.bricks += n;
  s.gift = null;
  return n;
}

/* ───────── 日期 ───────── */
export function today(now = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
export function daysSince(date, now = new Date()) {
  if (!date) return 0;
  return Math.round((new Date(`${today(now)}T00:00:00`) - new Date(`${date}T00:00:00`)) / 864e5);
}

/* ───────── 開放與勝場 ───────── */
export const won = (s, id, b) => ((s.wins[id] || [])[b - 1] || 0) > 0;
export const unitDone = (s, id) => won(s, id, 3);
export const unitOpen = (s, U) => U.id === 'boss' ? bossOpen(s) : U.no <= s.upto;
export const openUnits = s => UNITS.filter(U => U.id !== 'boss' && unitOpen(s, U));
// 魔王：打開的對手全部打贏冠軍賽。
export const bossOpen = s => openUnits(s).length > 0 && openUnits(s).every(U => unitDone(s, U.id));
export const roundOpen = (s, id, b) => b === 1 || won(s, id, b - 1);
export const maxHp = (id, b) => HP[b - 1] + (id === BOSS.id ? BOSS_EXTRA : 0);

// 🚨 求救信號：打過、還沒全破、又幾天沒回去的對手。回去打就解除並多拿積木，不扣任何東西。
export function isSOS(s, U, now = new Date()) {
  if (U.id === 'boss' || !unitOpen(s, U) || unitDone(s, U.id)) return false;
  const last = s.visited[U.id];
  return Boolean(last) && daysSince(last, now) >= SOS_DAYS;
}
export const sosList = (s, now = new Date()) => UNITS.filter(U => isSOS(s, U, now));

/* ───────── 對戰 ───────── */
export function newBattle(s, U, b, now = new Date()) {
  const hp = maxHp(U.id, b);
  return { id: U.id, b, hp, max: hp, redo: [], recent: [], mist: 0, earned: 0, bonus: 0, sos: isSOS(s, U, now), q: null, miss: 0 };
}

// 蓄力：力量條 0～100，80 以上第一擊兩倍。
export function charge(B, power) {
  B.bonus = power >= CHARGE_DOUBLE ? 1 : 0;
  return B.bonus;
}

function track(s, B, q, ok) {
  const st = s.stats[B.id] ?? (s.stats[B.id] = { ok: 0, miss: 0 });
  st[ok ? 'ok' : 'miss']++;
  if (q.key) {
    const f = s.facts[q.key] ?? (s.facts[q.key] = { ok: 0, miss: 0, last: null });
    f[ok ? 'ok' : 'miss']++;
    f.last = ok ? 'ok' : 'miss';
  }
  if (!ok) {
    s.wrong[q.p] = (s.wrong[q.p] || 0) + 1;
    const keys = Object.keys(s.wrong);
    if (keys.length > 60) delete s.wrong[keys[0]];
  }
}

// 答錯一個選項：只記一次「這題沒有一次答對」，不扣自己的任何東西。
export function wrongPick(s, B) {
  B.miss++;
  B.mist++;
}

// 答對：回傳這一下的結果，畫面依此演動畫。
export function rightPick(s, B, now = new Date()) {
  const q = B.q, first = B.miss === 0;
  const out = { first, dmg: 0, coins: 0, held: false, sos: 0 };
  if (first) {
    let dmg = 1 + B.bonus;
    B.bonus = 0;
    // 還有「再挑戰」沒做完，對手會撐住最後一點，答完才倒下。
    if (B.redo.length && B.hp - dmg <= 0) { dmg = Math.max(0, B.hp - 1); out.held = true; }
    B.hp = Math.max(0, B.hp - dmg);
    out.dmg = dmg;
    out.coins = q.re ? COINS.redo : COINS.first;
    s.st.ok++;
    s.st.combo++;
    s.st.best = Math.max(s.st.best, s.st.combo);
    track(s, B, q, true);
    if (B.sos) { out.sos = SOS_BONUS; B.sos = false; }
  } else {
    s.st.combo = 0;
    B.redo.push({ ...q, re: false, again: true });
    out.coins = COINS.after;
    track(s, B, q, false);
  }
  s.visited[B.id] = today(now);
  s.bricks += out.coins + out.sos;
  B.earned += out.coins + out.sos;
  return out;
}

// 下一題：再挑戰的題目會穿插回來，對手只剩 1 點時一定先出。
export function takeRedo(B, rand = Math.random) {
  if (!B.redo.length) return null;
  if (B.hp <= 1 || rand() < 0.35) return { ...B.redo.shift(), re: true };
  return null;
}

export function finishBattle(s, B) {
  const arr = s.wins[B.id] || [0, 0, 0];
  const first = !arr[B.b - 1];
  arr[B.b - 1] = (arr[B.b - 1] || 0) + 1;
  s.wins[B.id] = arr;
  s.st.battles++;
  const perfect = B.mist === 0;
  if (perfect) s.st.perfect++;
  let part = null;
  if (first) {
    const [t, k] = REWARD[B.id][B.b - 1];
    if (!s.owned[t].includes(k)) s.owned[t].push(k);
    part = [t, k];
  }
  const bonus = first ? WIN_FIRST[B.b - 1] : WIN_AGAIN;
  s.bricks += bonus;
  B.earned += bonus;
  return { first, perfect, part, bonus, medals: checkMedals(s) };
}

export function checkMedals(s, now = Date.now()) {
  const got = [];
  for (const m of MEDALS) if (!s.medals[m.id] && m.test(s)) { s.medals[m.id] = now; got.push(m); }
  return got;
}

/* ───────── 工坊 ───────── */
export const owns = (s, t, k) => (s.owned[t] || []).includes(k);
export function buy(s, t, k) {
  const item = SHOP.find(([tt, kk]) => tt === t && kk === k);
  if (!item || owns(s, t, k) || s.bricks < item[2]) return false;
  s.bricks -= item[2];
  s.owned[t].push(k);
  return true;
}
export function equip(s, t, k) {
  if (!PARTS[t] || !owns(s, t, k)) return false;
  s.hero[t] = k;
  return true;
}

/* ───────── 備份碼 ───────── */
export function backupCode(s) {
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return BACKUP_PREFIX + btoa(bin);
}
export function restoreCode(code) {
  const raw = String(code).trim();
  if (!raw.startsWith(BACKUP_PREFIX)) return null;
  try {
    const bin = atob(raw.slice(BACKUP_PREFIX.length));
    const json = new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
    return revive(JSON.parse(json));
  } catch { return null; }
}
