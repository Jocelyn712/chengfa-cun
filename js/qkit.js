// 出題共用的工具：亂數、選項、插圖、九九。二上（units.js）和二下（units2b.js）都用。
// 只產生資料與 SVG 字串，不碰畫面，所以可以在 node 裡測試。
//
// 題目物件：
//   p     題目文字。分數寫成 {1/4}，畫面上會排成上下的分數。
//   big   題目本身就是算式，字放大。
//   pic   插圖（SVG 字串）。
//   opts  選項字串，第一個是正解，畫面上會打亂順序。
//   kind  'num' 數字、'txt' 文字、'sym' 大小符號、'frac' 分數、'pic' 圖形選項。
//   calc  可以直接算出正解的算式（測試用來核對答案）。
//   key   九九的算式（例如 7×8），用來記錄哪一句熟了。
//   hint  答錯一次後出現的提示圖。

export const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export function shuf(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 正解放第一個，後面接不重複的錯誤選項。
export function choices(ans, wrongs, n = 4) {
  const out = [String(ans)];
  for (const w of wrongs) {
    if (out.length >= n) break;
    const s = String(w);
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

// 數字選項：先放「常見的錯法」，不夠再補附近的數。
export function numChoices(ans, wrongs, { lo = 0, hi = Infinity, n = 4 } = {}) {
  const ok = v => Number.isInteger(v) && v >= lo && v <= hi && v !== ans;
  const list = wrongs.filter(ok);
  for (let d = 1; d < 60; d++) {
    if (ok(ans + d)) list.push(ans + d);
    if (ok(ans - d)) list.push(ans - d);
  }
  return choices(ans, list, n);
}

export const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
export const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export const MONTH_DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const BIG_MONTHS = [1, 3, 5, 7, 8, 10, 12];
export const SMALL_MONTHS = [4, 6, 9, 11];

// 1～1000 的國字讀法：608 → 六百零八、610 → 六百一十。
export function cnNum(n) {
  if (n === 1000) return '一千';
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
  let s = '';
  if (h) s += CN[h] + '百';
  if (t) s += (h || t > 1 ? CN[t] : '') + '十';
  else if (h && o) s += '零';
  if (o) s += CN[o];
  return s || '零';
}

/* ───────── 插圖 ───────── */
export const K = '#2b2540';
export const KS = `stroke="${K}" stroke-width="2" stroke-linejoin="round"`;
export const svg = (w, h, body, cls = '') =>
  `<svg class="qsvg ${cls}" viewBox="0 0 ${w} ${h}" style="max-width:${Math.min(w * 1.6, 560)}px" aria-hidden="true">${body}</svg>`;
export const txt = (x, y, s, size = 14, fill = K, weight = 800) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle" dominant-baseline="middle">${s}</text>`;

// 一組一組的點：每組 per 個，共 groups 組；extra 是另外多出來的。
export function groupsPic(per, groups, { extra = 0, gone = 0, color = '#ffd43b' } = {}) {
  const cols = Math.min(per, 5), rows = Math.ceil(per / 5);
  const bw = cols * 11 + 8, bh = rows * 11 + 8;
  const perRow = Math.min(groups, 5);
  let out = '';
  for (let g = 0; g < groups; g++) {
    const gx = 4 + (g % perRow) * (bw + 6), gy = 4 + Math.floor(g / perRow) * (bh + 6);
    out += `<rect x="${gx}" y="${gy}" width="${bw}" height="${bh}" rx="6" fill="#fff" ${KS}/>`;
    for (let i = 0; i < per; i++) {
      const fill = i >= per - gone ? '#e9ecef' : color;
      out += `<circle cx="${gx + 9.5 + (i % 5) * 11}" cy="${gy + 9.5 + Math.floor(i / 5) * 11}" r="4.2" fill="${fill}" stroke="${K}" stroke-width="1.4"/>`;
    }
  }
  const gRows = Math.ceil(groups / perRow);
  let w = 8 + perRow * (bw + 6), h = 8 + gRows * (bh + 6);
  if (extra) {
    const ex = w + 4;
    for (let i = 0; i < extra; i++)
      out += `<circle cx="${ex + 6 + (i % 3) * 11}" cy="${10 + Math.floor(i / 3) * 11}" r="4.2" fill="${color}" stroke="${K}" stroke-width="1.4"/>`;
    w += 40;
    h = Math.max(h, 12 + Math.ceil(extra / 3) * 11);
  }
  return svg(w, h, out);
}

// 一堆東西（分裝、平分用）。
export function pilePic(total, color = '#ff8787') {
  const per = total > 40 ? 10 : 8;
  let out = '';
  for (let i = 0; i < total; i++)
    out += `<circle cx="${12 + (i % per) * 15}" cy="${12 + Math.floor(i / per) * 15}" r="5.5" fill="${color}" stroke="${K}" stroke-width="1.5"/>`;
  return svg(12 + per * 15, 10 + Math.ceil(total / per) * 15, out);
}

export function moneyPic(n500, n100, n10, n1) {
  let out = '', x = 6;
  const bill = (v, fill) => {
    out += `<rect x="${x}" y="8" width="58" height="32" rx="4" fill="${fill}" ${KS}/><rect x="${x + 4}" y="12" width="50" height="24" rx="3" fill="none" stroke="#fff" stroke-width="1.5"/>${txt(x + 29, 25, v, 13)}`;
    x += 64;
  };
  const coin = (v, fill) => {
    out += `<circle cx="${x + 13}" cy="24" r="13" fill="${fill}" ${KS}/>${txt(x + 13, 25, v, 11)}`;
    x += 30;
  };
  for (let i = 0; i < n500; i++) bill('500元', '#ffc078');
  for (let i = 0; i < n100; i++) bill('100元', '#ff8787');
  for (let i = 0; i < n10; i++) coin('10', '#ced4da');
  for (let i = 0; i < n1; i++) coin('1', '#e8c28a');
  return svg(x + 4, 48, out);
}

// 天平：tilt -1 左邊重、1 右邊重、0 一樣重。
export function balancePic(left, right, tilt) {
  const a = tilt * 10, rad = a * Math.PI / 180;
  const lx = 110 - 70 * Math.cos(rad), ly = 50 - 70 * Math.sin(rad);
  const rx = 110 + 70 * Math.cos(rad), ry = 50 + 70 * Math.sin(rad);
  const pan = (x, y, label) =>
    `<line x1="${x}" y1="${y}" x2="${x - 22}" y2="${y + 34}" stroke="${K}" stroke-width="1.5"/><line x1="${x}" y1="${y}" x2="${x + 22}" y2="${y + 34}" stroke="${K}" stroke-width="1.5"/>` +
    `<rect x="${x - 30}" y="${y + 14}" width="60" height="20" rx="5" fill="#fff3bf" ${KS}/>${txt(x, y + 24, label, 12)}` +
    `<path d="M${x - 30} ${y + 34} h60 l-8 8 h-44Z" fill="#adb5bd" ${KS}/>`;
  return svg(220, 124,
    `<path d="M100 112 h20 l-6 -60 h-8Z" fill="#868e96" ${KS}/><rect x="80" y="110" width="60" height="8" rx="3" fill="#495057" ${KS}/>` +
    `<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="50" r="5" fill="#ffd43b" ${KS}/>` +
    pan(lx, ly, left) + pan(rx, ry, right));
}

export function polyPoints(n, cx, cy, r, wobble = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = -Math.PI / 2 + (i * 2 * Math.PI) / n + (n === 4 ? Math.PI / 4 : 0);
    const rr = r * (1 - wobble * ((i * 7) % 3) / 6);
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`);
  }
  return pts.join(' ');
}
export const SHAPE_FILL = ['#74c0fc', '#ffa8a8', '#b2f2bb', '#ffe066', '#d0bfff'];
export function polyPic(n, fill = pick(SHAPE_FILL), wobble = 0.5) {
  return svg(110, 100, `<polygon points="${polyPoints(n, 55, 52, 42, wobble)}" fill="${fill}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`);
}

export function rectPic(w, h, square) {
  const W = 40 + w * 14, H = 30 + h * 12;
  return svg(W + 96, H + 40,
    `<rect x="30" y="20" width="${W}" height="${H}" fill="${square ? '#b2f2bb' : '#a5d8ff'}" stroke="${K}" stroke-width="3"/>` +
    txt(30 + W / 2, 12, `${w} 公分`, 13) + txt(30 + W + 26, 20 + H / 2, `${h} 公分`, 13));
}

export function trianglePic(a, b, c) {
  return svg(200, 130,
    `<polygon points="100,14 186,116 14,116" fill="#ffe066" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>` +
    txt(40, 60, `${a} 公分`, 13) + txt(162, 60, `${b} 公分`, 13) + txt(100, 126, `${c} 公分`, 13));
}

export function boxPic(cube) {
  const w = cube ? 60 : 96, h = 60, d = 30;
  return svg(w + d + 20, h + d + 20,
    `<polygon points="10,${d + 10} ${10 + d},10 ${10 + d + w},10 ${10 + w},${d + 10}" fill="#d0ebff" ${KS} stroke-width="2.5"/>` +
    `<polygon points="${10 + w},${d + 10} ${10 + d + w},10 ${10 + d + w},${10 + h} ${10 + w},${d + 10 + h}" fill="#74c0fc" ${KS} stroke-width="2.5"/>` +
    `<rect x="10" y="${d + 10}" width="${w}" height="${h}" fill="#a5d8ff" ${KS} stroke-width="2.5"/>`);
}

export function calendarPic(month, start) {
  const days = MONTH_DAYS[month];
  let out = `<rect x="2" y="2" width="226" height="${36 + Math.ceil((start + days) / 7) * 22}" rx="8" fill="#fff" ${KS}/>` +
    `<rect x="2" y="2" width="226" height="22" rx="8" fill="#ff8787" ${KS}/>${txt(115, 14, `${month} 月`, 13, '#fff')}`;
  WEEK.forEach((w, i) => { out += txt(18 + i * 32, 34, w, 12, i === 0 ? '#e03131' : K); });
  for (let d = 1; d <= days; d++) {
    const c = (start + d - 1) % 7, r = Math.floor((start + d - 1) / 7);
    out += txt(18 + c * 32, 56 + r * 22, d, 12, c === 0 ? '#e03131' : K, 600);
  }
  return svg(230, 44 + Math.ceil((start + days) / 7) * 22, out);
}

// 分數圖：n 等分塗一份。cuts 給了就是「沒有平分」的切法（0～1 的位置）。
export function fracPic(n, kind = 'circle', { cuts = null, size = 96, fill = '#ff922b' } = {}) {
  if (kind === 'circle' && !cuts) {
    const r = size / 2 - 4, c = size / 2;
    let out = `<circle cx="${c}" cy="${c}" r="${r}" fill="#fff" stroke="${K}" stroke-width="3"/>`;
    const a0 = -Math.PI / 2, a1 = a0 + (2 * Math.PI) / n;
    if (n === 1) out = `<circle cx="${c}" cy="${c}" r="${r}" fill="${fill}" stroke="${K}" stroke-width="3"/>`;
    else {
      const big = 2 * Math.PI / n > Math.PI ? 1 : 0;
      out += `<path d="M${c} ${c} L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 ${big} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z" fill="${fill}"/>`;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i * 2 * Math.PI) / n;
        out += `<line x1="${c}" y1="${c}" x2="${(c + r * Math.cos(a)).toFixed(1)}" y2="${(c + r * Math.sin(a)).toFixed(1)}" stroke="${K}" stroke-width="2.5"/>`;
      }
      out += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${K}" stroke-width="3"/>`;
    }
    return svg(size, size, out);
  }
  const W = size * 1.4, H = size * 0.7;
  const xs = cuts ?? Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
  const edges = [0, ...xs, 1];
  let out = `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="#fff" stroke="${K}" stroke-width="3"/>`;
  out += `<rect x="3" y="3" width="${(W - 6) * edges[1]}" height="${H - 6}" fill="${fill}"/>`;
  for (const x of xs) out += `<line x1="${3 + (W - 6) * x}" y1="3" x2="${3 + (W - 6) * x}" y2="${H - 3}" stroke="${K}" stroke-width="2.5"/>`;
  out += `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="none" stroke="${K}" stroke-width="3"/>`;
  return svg(W, H, out);
}

/* ───────── 九九 ───────── */

// 還沒熟的算式出現機會是熟的三倍。
export function pickFact(tables, state) {
  const pool = [];
  for (const a of tables) for (let b = 1; b <= 9; b++) {
    const f = state?.facts?.[`${a}×${b}`];
    const w = f?.last === 'ok' ? 1 : 3;
    for (let i = 0; i < w; i++) pool.push([a, b]);
  }
  return pick(pool);
}

export function timesQ(a, b, { missing = false } = {}) {
  const ans = a * b;
  if (missing) {
    return {
      p: `${a}×□＝${ans}`, big: true, kind: 'num', key: `${a}×${b}`, calc: `${ans}/${a}`,
      opts: numChoices(b, [b + 1, b - 1, a], { lo: 1, hi: 9, n: 4 }),
      hint: groupsPic(a, b), say: `${a}乘多少等於${ans}`,
    };
  }
  return {
    p: `${a}×${b}＝？`, big: true, kind: 'num', key: `${a}×${b}`, calc: `${a}*${b}`,
    opts: numChoices(ans, [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, ans + 10, ans - 10], { lo: 1, hi: 90 }),
    hint: groupsPic(a, b), say: `${a}乘${b}等於多少`,
  };
}

export const timesGen = tables => [({ b, state }) => {
  const [x, y] = pickFact(tables, state);
  return timesQ(x, y, { missing: b === 3 && Math.random() < 0.3 });
}];

