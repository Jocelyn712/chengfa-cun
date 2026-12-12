import { BOSS, UNITS, genQ, unitById } from './units.js';
import { shuf } from './qkit.js';
import { annotate } from './zhuyin.js';
import { BASE_COLORS, MEDALS, PAINT, PARTS, REWARD, SHOP } from './parts.js';
import { BRICK, badgeSVG, colorOf, heroSVG, villainSVG } from './art.js';
import {
  COINS, HP, SOS_BONUS, WIN_AGAIN, WIN_FIRST, backupCode, bossOpen, buy, charge, claimGift, equip, finishBattle,
  freshState, load, newBattle, openUnits, owns, restoreCode, rightPick, roundOpen, save, sosList, takeRedo,
  unitDone, unitOpen, won, wrongPick,
} from './model.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 文字裡的 {1/4} 排成上下的分數。
const rich = s => esc(s).replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><i>$1</i><i>$2</i></span>');
const ROUND = ['熱身賽', '正式賽', '冠軍賽'];

let S = load(localStorage);
let view = S.created ? 'map' : 'create';
let B = null;          // 進行中的對戰
let workTab = 'helmet';
let lock = false;
const persist = () => save(localStorage, S);

/* ───────── 聲音 ───────── */
let AC = null;
function tone(freqs, dur = 0.1) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.06, AC.currentTime + i * dur);
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + (i + 1) * dur);
      o.connect(g); g.connect(AC.destination);
      o.start(AC.currentTime + i * dur); o.stop(AC.currentTime + (i + 1) * dur);
    });
  } catch { /* 沒有聲音也能玩 */ }
}
const CNN = { 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 8: '八' };
function speak(text) {
  if (!window.speechSynthesis) return;
  const t = text.replace(/\{1\/(\d)\}/g, (_, n) => `${CNN[n] || n}分之一`).replace(/×/g, '乘').replace(/＝？/g, '等於多少')
    .replace(/＝/g, '等於').replace(/＋/g, '加').replace(/－/g, '減').replace(/□/g, '多少').replace(/＿/g, '什麼').replace(/？/g, '');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = 'zh-TW'; u.rate = 0.9;
  speechSynthesis.speak(u);
}

/* ───────── 外框 ───────── */
function topbar() {
  document.querySelectorAll('[data-nav]').forEach(b => b.toggleAttribute('aria-current', b.dataset.nav === view));
  $('#brick-count').textContent = S.bricks;
  $('#brick-chip').hidden = !S.created;
  $('header nav').hidden = !S.created;
}

function render() {
  topbar();
  const html = { create: createHTML, map: mapHTML, battle: battleHTML, work: workHTML, dex: dexHTML, parent: parentHTML }[view]();
  app.innerHTML = html;
  app.className = `view-${view}`;
}

function overlay(html) {
  closeOverlay();
  const d = document.createElement('div');
  d.className = 'ov';
  d.innerHTML = `<div class="ovc">${html}</div>`;
  document.body.append(d);
}
function closeOverlay() { document.querySelectorAll('.ov').forEach(o => o.remove()); }

function go(v) {
  closeOverlay();
  if (view === 'battle' && v !== 'battle') { B = null; clearInterval(chargeTimer); }
  view = v;
  if (v === 'parent') history.replaceState(null, '', '#parent');
  else if (location.hash) history.replaceState(null, '', location.pathname);
  render();
  scrollTo(0, 0);
}

/* ───────── 建立英雄 ───────── */
function colorRow(label, field) {
  const paints = S.owned.paint.map(k => k);
  return `<div class="row"><div class="rl">${label}</div><div class="swatches">${BASE_COLORS.map(c =>
    `<button class="sw ${S.hero[field] === c ? 'on' : ''}" style="background:${c}" data-act="color" data-f="${field}" data-c="${c}" aria-label="${c}"></button>`).join('')}${paints.map(k =>
    `<button class="sw special ${S.hero[field] === k ? 'on' : ''}" style="background:${PAINT[k]}" data-act="color" data-f="${field}" data-c="${k}" aria-label="${PARTS.paint.list[k]}"><small>${PARTS.paint.list[k]}</small></button>`).join('')}</div></div>`;
}

function createHTML() {
  return `<section class="create"><div class="hero-preview">${heroSVG(S.hero, { cls: 'big bob' })}</div>
  <div class="panel"><h1>做出你的積木英雄！</h1>
  <p class="sub">打敗搗亂積木城的機器人，收集零件，把英雄改造得更厲害。</p>
  <div class="row"><div class="rl">英雄的名字</div><input id="nm" class="nm" maxlength="8" placeholder="例如：閃電俠客" value="${esc(S.name)}"></div>
  ${colorRow('主色', 'color')}${colorRow('配色', 'color2')}
  <button class="go huge" data-act="create">出發！</button></div></section>`;
}

/* ───────── 地圖 ───────── */
function foeCard(U) {
  const open = unitOpen(S, U), isB = U.id === 'boss', sos = sosList(S).includes(U);
  const ws = [1, 2, 3].map(b => won(S, U.id, b));
  const why = isB ? '打開的機器人全部打贏冠軍賽後出現' : '學校教到後，請爸媽在家長頁打開';
  return `<button class="foe ${open ? '' : 'lock'} ${isB ? 'boss' : ''} ${sos ? 'sos' : ''}" data-act="pick" data-u="${U.id}" ${open ? '' : 'aria-disabled="true"'}>
   ${sos ? '<span class="sosb">🚨 求救</span>' : ''}
   <div class="fv">${open ? villainSVG(U, { cls: 'idle' }) : '<div class="fog">？</div>'}</div>
   <div class="ft"><small>${isB ? '最終對決' : `第 ${U.no} 單元`}・${esc(U.name)}</small>
   <b>${open ? esc(U.foe) : '？？？'}</b>
   <span class="wins">${ws.map((w, k) => `<i class="${w ? 'on' : ''}">${w ? '★' : k + 1}</i>`).join('')}</span>
   ${open ? '' : `<em>${why}</em>`}</div></button>`;
}

function mapHTML() {
  const sos = sosList(S);
  return `<section class="hello">${heroSVG(S.hero, { cls: 'mid bob' })}<div><h1>${esc(S.name)}，積木城需要你！</h1>
   <p class="sub">每個機器人要打三場：熱身賽、正式賽、冠軍賽。第一次打贏每一場，都會拿到新零件。</p>
   ${sos.length ? `<p class="sosline">🚨 ${sos.map(U => esc(U.foe)).join('、')} 又回來搗亂了！回去打一場，多拿 ${SOS_BONUS} 塊積木。</p>` : ''}</div></section>
  <h2 class="zone">二上積木城 <small>翰林二上・學校教到哪裡就打開到哪裡</small></h2><div class="road">${UNITS.map(foeCard).join('')}${foeCard(BOSS)}</div>`;
}

function pickHTML(U) {
  return `<h2>${U.id === 'boss' ? '最終對決' : esc(U.name)}</h2><div class="pfoe">${villainSVG(U, { cls: 'idle' })}</div><p class="big"><b>${esc(U.foe)}</b></p>
  <div class="btns col">${[1, 2, 3].map(b => {
    const open = roundOpen(S, U.id, b), [t, k] = REWARD[U.id][b - 1], got = won(S, U.id, b);
    return `<button class="go ${got ? 'w' : ''}" data-act="fight" data-u="${U.id}" data-b="${b}" ${open ? '' : 'disabled'}>第 ${b} 場・${ROUND[b - 1]}
     <small>${open ? `機器人能量 ${HP[b - 1] + (U.id === 'boss' ? 3 : 0)}・獎勵：${PARTS[t].list[k]}${got ? '（拿到了）' : ''}` : '先打贏前一場'}</small></button>`;
  }).join('')}<button class="go w" data-act="close">先不要</button></div>`;
}

/* ───────── 對戰 ───────── */
let chargeTimer = null;
function startBattle(id, b) {
  const U = unitById(id);
  B = newBattle(S, U, b);
  B.U = U;
  B.stage = 'charge';
  B.power = 0;
  view = 'battle';
  closeOverlay();
  render();
  scrollTo(0, 0);
  clearInterval(chargeTimer);
  let t = 0;
  chargeTimer = setInterval(() => {
    if (!B || B.stage !== 'charge') { clearInterval(chargeTimer); return; }
    t += 0.06;
    B.power = Math.round((Math.sin(t * 2.2 - Math.PI / 2) * 0.5 + 0.5) * 100);
    const bar = $('#pw i');
    if (bar) { bar.style.width = `${B.power}%`; bar.classList.toggle('hot', B.power >= 80); }
  }, 40);
}

function nextQ() {
  const r = takeRedo(B);
  B.q = r || genQ(B.U, B.b, S, B.recent, openUnits(S));
  B.recent = [B.q.p, ...B.recent].slice(0, 6);
  B.miss = 0;
  B.order = shuf(B.q.opts.map((o, k) => ({ o, k })));
  B.bad = new Set();
}

function arenaHTML() {
  const U = B.U;
  return `<div class="arena"><div class="hpb me"><b>${esc(S.name)}</b><span class="earn">${BRICK} +${B.earned}</span></div>
   <div class="hpb foe"><b>${esc(U.foe)}</b><div class="bar"><i style="width:${(B.hp / B.max) * 100}%"></i></div><span class="hpn">能量 ${B.hp}</span></div>
   <div class="stage"><div class="pl" id="pl">${heroSVG(S.hero, { cls: 'bob' })}</div><div class="op" id="op">${villainSVG(U, { cls: 'idle' })}</div></div></div>`;
}

function battleHTML() {
  const U = B.U;
  const head = `<div class="bh"><button class="back" data-act="map">← 地圖</button><b>${esc(U.foe)}・第 ${B.b} 場 ${ROUND[B.b - 1]}</b></div>`;
  if (B.stage === 'charge') {
    return `${head}${arenaHTML()}<div class="launch"><p class="big">按下「出擊」！力量條到紅色的地方，第一拳變兩倍！</p>
     <div class="pw" id="pw"><i></i><span class="mark"></span></div><button class="go huge" data-act="launch">出擊！</button></div>`;
  }
  const q = B.q;
  const opts = B.order.map(({ o, k }) => `<button class="opt ${q.kind}" data-act="ans" data-k="${k}" ${B.bad.has(k) ? 'disabled' : ''}>${q.kind === 'pic' ? o : rich(o)}</button>`).join('');
  return `${head}${arenaHTML()}<div class="q">
   ${q.re ? '<div class="redo">再挑戰：剛剛這題答錯過，這次一次答對！</div>' : ''}
   <div class="qp ${q.big ? 'big' : ''}"><span>${rich(q.p)}</span><button class="say" data-act="say" aria-label="唸題目">🔊</button></div>
   ${q.pic ? `<div class="qpic">${q.pic}</div>` : ''}
   ${B.miss && q.hint ? `<div class="hint"><small>提示</small>${q.hint}</div>` : ''}
   <div class="opts ${q.kind} n${q.opts.length}">${opts}</div></div>`;
}

function fx(text, cls = '') {
  const a = $('.stage');
  if (!a) return;
  const d = document.createElement('div');
  d.className = `fx ${cls}`;
  d.textContent = text;
  a.append(d);
  setTimeout(() => d.remove(), 1300);
}
function flyBricks(n) {
  const a = $('.stage');
  if (!a) return;
  for (let i = 0; i < Math.min(n, 8); i++) {
    const d = document.createElement('div');
    d.className = 'fly';
    d.innerHTML = BRICK;
    d.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    d.style.setProperty('--dy', `${-60 - Math.random() * 80}px`);
    d.style.animationDelay = `${i * 40}ms`;
    a.append(d);
    setTimeout(() => d.remove(), 1200);
  }
}

function attack(dmg) {
  const pl = $('#pl'), op = $('#op');
  pl.classList.remove('dash'); void pl.offsetWidth; pl.classList.add('dash');
  setTimeout(() => {
    if (dmg) { op.classList.remove('hurt'); void op.offsetWidth; op.classList.add('hurt'); }
    const bar = $('.hpb.foe .bar i');
    if (bar) bar.style.width = `${(B.hp / B.max) * 100}%`;
    const sp = $('.hpb.foe .hpn');
    if (sp) sp.textContent = `能量 ${B.hp}`;
    const me = $('.hpb.me .earn');
    if (me) me.innerHTML = `${BRICK} +${B.earned}`;
    $('#brick-count').textContent = S.bricks;
  }, 260);
}

function answer(k, btn) {
  if (lock || !B || B.stage !== 'q') return;
  if (k !== 0) {
    wrongPick(S, B);
    B.bad.add(k);
    btn.classList.add('no');
    btn.disabled = true;
    tone([300, 220], 0.12);
    const pl = $('#pl');
    pl.classList.remove('wob'); void pl.offsetWidth; pl.classList.add('wob');
    fx('再想一想！', 'soft');
    if (B.miss === 1 && B.q.hint) {
      const opts = $('.opts');
      opts.insertAdjacentHTML('beforebegin', `<div class="hint"><small>提示</small>${B.q.hint}</div>`);
    }
    persist();
    return;
  }
  lock = true;
  btn.classList.add('ok');
  const r = rightPick(S, B);
  if (r.first) {
    attack(r.dmg);
    flyBricks(r.coins);
    tone([660, 880, 1320], 0.08);
    fx(r.dmg > 1 ? '超級重拳！' : r.held ? '機器人撐住了！還有再挑戰' : ['碰！', '命中！', '漂亮！', '好厲害！'][Math.floor(Math.random() * 4)]);
    if (r.sos) setTimeout(() => fx(`解除求救 +${r.sos}`, 'gold'), 600);
  } else {
    attack(0);
    tone([523, 659], 0.1);
    fx('答對了！等一下再挑戰一次', 'soft');
  }
  persist();
  setTimeout(() => {
    lock = false;
    if (!B) return;
    if (B.hp <= 0) win();
    else { nextQ(); render(); }
  }, r.first ? 1150 : 1500);
}

function win() {
  const U = B.U, b = B.b;
  const r = finishBattle(S, B);
  persist();
  const op = $('#op');
  if (op) op.classList.add('down');
  tone([523, 659, 784, 1046, 1318], 0.12);
  const part = r.part ? `<div class="reward"><div class="pi">${heroSVG(tryOn(r.part))}</div><b>新零件：${PARTS[r.part[0]].list[r.part[1]]}</b><small>${PARTS[r.part[0]].name}・到英雄工坊裝上</small></div>` : '';
  setTimeout(() => overlay(`<div class="winbig">勝利！</div><div class="pfoe">${heroSVG(S.hero, { cls: 'bob' })}</div>
   <p>${esc(U.foe)}被打散成一堆積木了！${r.perfect ? '<br>每一題都一次答對，完美勝利！' : ''}<br>這場拿到 ${BRICK} ${B.earned}</p>${part}
   ${r.medals.map(m => `<div class="reward">${badgeSVG(m.icon, true)}<b>新徽章：${m.name}</b></div>`).join('')}
   <div class="btns">${b < 3 ? `<button class="go" data-act="fight" data-u="${U.id}" data-b="${b + 1}">下一場</button>` : ''}
   ${r.part ? '<button class="go b" data-act="work-equip">去裝零件</button>' : ''}
   <button class="go w" data-act="map">回地圖</button></div>`), 900);
  B.stage = 'done';
}

// 預覽：把這個零件裝在現在的英雄身上看看。
function tryOn([t, k]) {
  if (t === 'paint') return { ...S.hero, color: k };
  return { ...S.hero, [t]: k };
}

/* ───────── 英雄工坊 ───────── */
function howToGet(t, k) {
  const src = Object.entries(REWARD).find(([, arr]) => arr.some(([tt, kk]) => tt === t && kk === k));
  if (!src) return t === 'emblem' && k === 'house' ? '乘法村的禮物' : '';
  const U = unitById(src[0]), b = src[1].findIndex(([tt, kk]) => tt === t && kk === k) + 1;
  return `打贏${U.foe}第 ${b} 場`;
}

function workHTML() {
  const tabs = Object.entries(PARTS).filter(([t]) => t !== 'paint').map(([t, p]) => [t, p.name]).concat([['paint', '顏色'], ['name', '名字']]);
  let inner;
  if (workTab === 'paint') {
    const left = Object.keys(PAINT).filter(k => !owns(S, 'paint', k));
    inner = `${colorRow('主色', 'color')}${colorRow('配色', 'color2')}
     ${left.length ? `<p class="sub">還沒拿到的特別顏色：${left.map(k => `${PARTS.paint.list[k]}（${howToGet('paint', k) || '商店'}）`).join('、')}</p>` : ''}${shopRow('paint')}`;
  } else if (workTab === 'name') {
    inner = `<div class="row"><div class="rl">英雄的名字</div><input id="nm2" class="nm" maxlength="8" value="${esc(S.name)}"><button class="go w" data-act="rename">改名字</button></div>`;
  } else {
    inner = `<div class="parts">${Object.entries(PARTS[workTab].list).map(([k, n]) => {
      const own = owns(S, workTab, k), on = S.hero[workTab] === k, sh = SHOP.find(x => x[0] === workTab && x[1] === k);
      return `<div class="part ${on ? 'on' : ''} ${own ? '' : 'locked'}">${own ? `<div class="pi">${heroSVG(tryOn([workTab, k]))}</div>` : '<div class="pi q">？</div>'}<b>${n}</b>
       ${on ? '<span class="tag">使用中</span>' : own ? `<button class="go sm" data-act="equip" data-t="${workTab}" data-k="${k}">裝上</button>`
        : sh ? `<button class="go sm" data-act="buy" data-t="${workTab}" data-k="${k}" ${S.bricks >= sh[2] ? '' : 'disabled'}>${BRICK} ${sh[2]} 買</button>`
          : `<small>${howToGet(workTab, k)}</small>`}</div>`;
    }).join('')}</div>`;
  }
  return `<section class="work"><div class="wpv">${heroSVG(S.hero, { cls: 'big bob' })}<b>${esc(S.name)}</b></div>
   <div class="wright"><h1>英雄工坊</h1><p class="sub">打贏機器人拿到的零件，在這裡裝上。有些零件可以用積木買。</p>
   <div class="tabs">${tabs.map(([t, n]) => `<button class="${workTab === t ? 'on' : ''}" data-act="wtab" data-t="${t}">${n}</button>`).join('')}</div>${inner}</div></section>`;
}
function shopRow(t) {
  const items = SHOP.filter(x => x[0] === t && !owns(S, t, x[1]));
  if (!items.length) return '';
  return `<div class="row"><div class="rl">商店</div><div class="swatches">${items.map(([, k, p]) =>
    `<button class="go sm" data-act="buy" data-t="${t}" data-k="${k}" ${S.bricks >= p ? '' : 'disabled'}><span class="dot" style="background:${PAINT[k]}"></span>${PARTS.paint.list[k]} ${BRICK} ${p}</button>`).join('')}</div></div>`;
}

/* ───────── 圖鑑 ───────── */
function dexHTML() {
  const all = UNITS.concat([BOSS]);
  const nParts = Object.values(S.owned).flat().length;
  const total = Object.values(PARTS).reduce((a, p) => a + Object.keys(p.list).length, 0);
  return `<h1>圖鑑</h1><h2 class="st">機器人圖鑑</h2><div class="dex">${all.map(U => {
    const seen = won(S, U.id, 1);
    return `<div class="dx ${seen ? '' : 'unk'}">${seen ? villainSVG(U) : '<div class="fog">？</div>'}<b>${seen ? esc(U.foe) : '？？？'}</b><small>${esc(U.name)}・${(S.wins[U.id] || []).filter(Boolean).length} / 3</small></div>`;
  }).join('')}</div>
  <h2 class="st">零件收集 ${nParts} / ${total}</h2><p class="sub">到「英雄工坊」看每個零件怎麼拿到。</p>
  <h2 class="st">徽章</h2><div class="medals">${MEDALS.map(m => `<div class="md ${S.medals[m.id] ? 'on' : ''}">${badgeSVG(m.icon, !!S.medals[m.id])}<b>${m.name}</b></div>`).join('')}</div>
  <p class="sub">一次答對 ${S.st.ok} 題・最多連續答對 ${S.st.best} 題・打贏 ${S.st.battles} 場</p>`;
}

/* ───────── 家長頁 ───────── */
function factGrid() {
  let rows = '<tr><th></th>' + Array.from({ length: 9 }, (_, i) => `<th>×${i + 1}</th>`).join('') + '</tr>';
  for (let a = 2; a <= 9; a++) {
    rows += `<tr><th>${a}</th>` + Array.from({ length: 9 }, (_, i) => {
      const f = S.facts[`${a}×${i + 1}`];
      const c = !f ? 'none' : f.last === 'ok' ? (f.miss ? 'ok2' : 'ok') : 'miss';
      return `<td class="${c}">${a * (i + 1)}</td>`;
    }).join('') + '</tr>';
  }
  return `<table class="facts">${rows}</table><p class="sub legend"><i class="ok"></i>一次答對（沒錯過）<i class="ok2"></i>錯過、最近一次答對了<i class="miss"></i>最近一次答錯<i class="none"></i>還沒遇到</p>`;
}

function parentHTML() {
  const wl = Object.entries(S.wrong).sort((a, b) => b[1] - a[1]).slice(0, 15);
  return `<section class="parent nz"><h1>家長頁</h1>
  <h2>學校教到第幾單元？（翰林二上）</h2>
  <p>只會打開教過的單元，魔王的總複習也只出打開的單元。</p>
  <div class="upto">${UNITS.map(U =>
    `<button class="${S.upto === U.no ? 'on' : ''}" data-act="upto" data-n="${U.no}">${U.no}. ${esc(U.name)}</button>`).join('')}</div>
  <p class="sub">目前：第 1～${S.upto} 單元</p>

  <h2>各單元</h2><table class="ustat"><tr><th>單元</th><th>勝場</th><th>一次答對</th><th>答錯過</th></tr>${UNITS.map(U => {
    const st = S.stats[U.id] || { ok: 0, miss: 0 };
    return `<tr><td>${U.no}. ${esc(U.name)}</td><td>${(S.wins[U.id] || []).filter(Boolean).length} / 3</td><td>${st.ok}</td><td>${st.miss}</td></tr>`;
  }).join('')}</table>

  <h2>九九 72 句</h2>${factGrid()}

  <h2>最近答錯過的題目</h2>${wl.length ? `<ul class="wl">${wl.map(([p, n]) => `<li>${rich(p)} <small>× ${n}</small></li>`).join('')}</ul>` : '<p class="sub">還沒有。</p>'}

  <h2>玩法與獎勵</h2>
  <ul class="rules">
   <li>每個機器人打三場（能量 ${HP.join('／')}），第一次打贏每一場都拿到一個英雄零件，另外送 ${WIN_FIRST.join('／')} 塊積木；再打一次送 ${WIN_AGAIN} 塊。</li>
   <li>一次答對：打掉機器人 1 點能量，拿 ${COINS.first} 塊積木（再挑戰題 ${COINS.redo} 塊）。答錯沒關係，選項變灰，可以再選；答錯後才答對拿 ${COINS.after} 塊，這題等一下會「再挑戰」。</li>
   <li>還有再挑戰沒答完，機器人會撐住最後 1 點，所以不能靠猜過關。</li>
   <li>沒有時間限制、不扣自己的血、不扣積木。出擊時力量條到 80% 以上，第一拳兩倍。</li>
   <li>🚨 求救：打過但還沒全破的機器人，3 天沒回去會發出求救；回去答對一題就解除，多送 ${SOS_BONUS} 塊。不會扣任何東西。</li>
   <li>乘法（一）（二）會多出還沒熟的九九算式；答錯一次後會出現圖的提示。每題都有 🔊 可以唸題目。</li>
   <li>單元對照翰林版二上：200 以內的數、二位數的加減法、認識公分、加減應用、容量、加減兩步驟、乘法（一）、時間、乘法（二）、面的大小比較。</li>
  </ul>

  <h2>備份與還原</h2>
  <p>進度存在這台 iPad 的 Safari 裡。換裝置或清除 Safari 資料前，先複製備份碼存起來。${S.backupAt ? `<br><small>上次複製：${esc(S.backupAt)}</small>` : ''}</p>
  <textarea id="bk" rows="3" readonly>${backupCode(S)}</textarea>
  <div class="btns"><button class="go w" data-act="copy">複製備份碼</button></div>
  <textarea id="rs" rows="3" placeholder="把備份碼貼在這裡"></textarea>
  <div class="btns"><button class="go w" data-act="restore">用備份碼還原</button><button class="go danger" data-act="reset">全部重來</button></div>
  <div class="btns"><button class="go" data-act="map">回遊戲</button></div></section>`;
}

/* ───────── 操作 ───────── */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (el.getAttribute('aria-disabled') === 'true') {
    if (a === 'pick') tone([300], 0.08);
    return;
  }
  switch (a) {
    case 'map': go('map'); break;
    case 'work': go('work'); break;
    case 'dex': go('dex'); break;
    case 'parent': go('parent'); break;
    case 'close': closeOverlay(); break;
    case 'color':
      S.hero[el.dataset.f] = el.dataset.c; persist(); render(); break;
    case 'create': {
      const nm = $('#nm').value.trim();
      S.name = nm || '積木英雄';
      S.created = true;
      persist();
      go('map');
      if (S.gift) {
        const g = S.gift, n = claimGift(S);
        persist();
        topbar();
        overlay(`<div class="winbig">禮物！</div><p>乘法村的村民聽說你要去當英雄，送來了禮物：</p>
         <div class="reward">${BRICK}<b>${n} 塊積木</b><small>你在乘法村練熟了 ${g.mastered} 句九九，乘法機器人會記得。</small></div>
         <div class="reward"><div class="pi">${heroSVG({ ...S.hero, emblem: 'house' })}</div><b>乘法村胸章</b><small>到英雄工坊的「胸章」裝上</small></div>
         <div class="btns"><button class="go" data-act="close">謝謝！</button></div>`);
      }
      break;
    }
    case 'pick': {
      const U = unitById(el.dataset.u);
      overlay(pickHTML(U));
      break;
    }
    case 'fight': startBattle(el.dataset.u, Number(el.dataset.b)); break;
    case 'launch': {
      if (!B || B.stage !== 'charge') break;
      clearInterval(chargeTimer);
      const dbl = charge(B, B.power);
      B.stage = 'q';
      nextQ();
      render();
      fx(dbl ? `力量 ${B.power}%！第一拳兩倍！` : `力量 ${B.power}%！`, dbl ? 'gold' : 'soft');
      tone(dbl ? [523, 784, 1046] : [523, 659], 0.08);
      break;
    }
    case 'ans': answer(Number(el.dataset.k), el); break;
    case 'say': speak(B?.q?.say || B?.q?.p || ''); break;
    case 'wtab': workTab = el.dataset.t; render(); break;
    case 'equip':
      if (equip(S, el.dataset.t, el.dataset.k)) { tone([660, 990], 0.07); persist(); render(); }
      break;
    case 'buy':
      if (buy(S, el.dataset.t, el.dataset.k)) {
        tone([523, 659, 784], 0.08);
        if (el.dataset.t !== 'paint') equip(S, el.dataset.t, el.dataset.k);
        persist(); render();
      }
      break;
    case 'work-equip': workTab = 'helmet'; go('work'); break;
    case 'rename': S.name = $('#nm2').value.trim() || S.name; persist(); render(); break;
    case 'upto': S.upto = Number(el.dataset.n); persist(); render(); break;
    case 'copy': {
      const t = $('#bk');
      t.select();
      const done = () => { S.backupAt = new Date().toLocaleString('zh-TW'); persist(); el.textContent = '複製好了！'; };
      (navigator.clipboard?.writeText(t.value) ?? Promise.reject()).then(done, () => { document.execCommand('copy'); done(); });
      break;
    }
    case 'restore': {
      const s = restoreCode($('#rs').value);
      if (!s) { alert('這個備份碼讀不出來，請確認有整段貼上。'); break; }
      if (!confirm('用這個備份碼取代現在的進度？')) break;
      S = s; persist(); go('map');
      break;
    }
    case 'reset':
      if (!confirm('全部重來會清掉英雄、零件和積木。確定嗎？（建議先複製備份碼）')) break;
      if (!confirm('真的要全部重來嗎？')) break;
      S = freshState(); persist(); view = 'create'; render();
      break;
  }
});

// 全注音：畫面上新出現的國字都標注音（家長頁 .nz 不標）
annotate(document.body);
new MutationObserver(muts => {
  for (const m of muts) {
    if (m.type === 'characterData') { const p = m.target.parentNode; if (p && !p.closest('.zw')) annotate(p); continue; }
    for (const n of m.addedNodes) {
      if (n.nodeType === 1 && !n.classList.contains('zw')) annotate(n);
      else if (n.nodeType === 3 && n.parentNode && !n.parentNode.closest('.zw')) annotate(n.parentNode);
    }
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true });

window.addEventListener('hashchange', () => { if (location.hash === '#parent') go('parent'); });
if (location.hash === '#parent') view = 'parent';
if (!S.created && view === 'parent') view = 'parent';
render();
