// 翰林二上十個單元的題目與對手。題目物件的格式見 qkit.js。
import {
  K, KS, R, choices, cnNum, groupsPic, numChoices, pick, pickFact, shuf, svg, timesQ, txt,
} from './qkit.js';

/* ───────── 二上用的插圖 ───────── */

// 錢：100 元鈔票、50／10／5／1 元硬幣。
function coinsPic(n100, n50, n10, n5, n1) {
  let out = '', x = 6;
  for (let i = 0; i < n100; i++) {
    out += `<rect x="${x}" y="8" width="58" height="32" rx="4" fill="#ff8787" ${KS}/><rect x="${x + 4}" y="12" width="50" height="24" rx="3" fill="none" stroke="#fff" stroke-width="1.5"/>${txt(x + 29, 25, '100元', 13)}`;
    x += 64;
  }
  const coin = (v, r, fill) => {
    out += `<circle cx="${x + r}" cy="24" r="${r}" fill="${fill}" ${KS}/>${txt(x + r, 25, v, r > 12 ? 12 : 10)}`;
    x += r * 2 + 4;
  };
  for (let i = 0; i < n50; i++) coin('50', 15, '#f8d66d');
  for (let i = 0; i < n10; i++) coin('10', 13, '#ced4da');
  for (let i = 0; i < n5; i++) coin('5', 12, '#dee2e6');
  for (let i = 0; i < n1; i++) coin('1', 10, '#e8c28a');
  return svg(x + 4, 48, out);
}

// 尺：0～12 公分，紙條從 start 量到 start+len。
function rulerPic(start, len) {
  const u = 26, x0 = 14;
  let out = `<rect x="${x0 + start * u}" y="6" width="${len * u}" height="18" rx="3" fill="#ffd43b" ${KS}/>`;
  out += `<rect x="4" y="30" width="${12 * u + 20}" height="40" rx="4" fill="#fff3bf" ${KS}/>`;
  for (let i = 0; i <= 12; i++) {
    out += `<line x1="${x0 + i * u}" y1="30" x2="${x0 + i * u}" y2="44" stroke="${K}" stroke-width="2"/>${txt(x0 + i * u, 57, i, 12)}`;
    if (i < 12) out += `<line x1="${x0 + i * u + u / 2}" y1="30" x2="${x0 + i * u + u / 2}" y2="38" stroke="${K}" stroke-width="1.2"/>`;
  }
  return svg(12 * u + 28, 76, out);
}

// 容器：名字＋可以裝幾杯。
function cupsPic(items) {
  let out = '', y = 4;
  for (const [name, n, color] of items) {
    out += `<path d="M6 ${y + 4} h34 l-4 36 h-26Z" fill="${color}" ${KS}/>${txt(23, y + 24, name.slice(0, 2), 11, '#fff')}`;
    for (let i = 0; i < n; i++) {
      const cx = 56 + i * 24;
      out += `<path d="M${cx} ${y + 16} h18 l-3 20 h-12Z" fill="#a5d8ff" ${KS}/>`;
    }
    out += txt(56 + n * 24 + 26, y + 26, `${n} 杯`, 14);
    y += 48;
  }
  const w = 56 + Math.max(...items.map(i => i[1])) * 24 + 56;
  return svg(w, y, out);
}

// 鐘面：h 點 m 分。短的紅色是時針，長的藍色是分針。
export function clockPic(h, m, size = 150) {
  const c = 70;
  let out = `<circle cx="${c}" cy="${c}" r="64" fill="#fff" stroke="${K}" stroke-width="4"/>`;
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 - 90) * Math.PI / 180, big = i % 5 === 0;
    const r1 = big ? 54 : 58;
    out += `<line x1="${(c + r1 * Math.cos(a)).toFixed(1)}" y1="${(c + r1 * Math.sin(a)).toFixed(1)}" x2="${(c + 62 * Math.cos(a)).toFixed(1)}" y2="${(c + 62 * Math.sin(a)).toFixed(1)}" stroke="${K}" stroke-width="${big ? 2.5 : 1}"/>`;
  }
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 - 90) * Math.PI / 180;
    out += txt((c + 44 * Math.cos(a)).toFixed(1), (c + 45 * Math.sin(a)).toFixed(1), n, 13);
  }
  const ha = ((h % 12) + m / 60) * 30 - 90, ma = m * 6 - 90;
  const hand = (deg, len, w, color) => {
    const a = deg * Math.PI / 180;
    return `<line x1="${c}" y1="${c}" x2="${(c + len * Math.cos(a)).toFixed(1)}" y2="${(c + len * Math.sin(a)).toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  out += hand(ma, 52, 4, '#1c7ed6') + hand(ha, 32, 7, '#e03131') + `<circle cx="${c}" cy="${c}" r="5" fill="${K}"/>`;
  return `<svg class="qsvg" viewBox="0 0 140 140" style="max-width:${size}px" aria-hidden="true">${out}</svg>`;
}

// 兩張紙疊在一起：大的那張在下面露出來。
function overlapPic(bigFirst) {
  const [A, B] = bigFirst ? [['甲', '#74c0fc', 120, 80], ['乙', '#ff8787', 80, 56]] : [['甲', '#ff8787', 80, 56], ['乙', '#74c0fc', 120, 80]];
  const back = A[2] > B[2] ? A : B, front = back === A ? B : A;
  return svg(150, 100,
    `<rect x="10" y="10" width="${back[2]}" height="${back[3]}" fill="${back[1]}" ${KS} stroke-width="3"/>${txt(10 + back[2] - 16, 10 + back[3] - 12, back[0], 15)}` +
    `<rect x="10" y="10" width="${front[2]}" height="${front[3]}" fill="${front[1]}" ${KS} stroke-width="3"/>${txt(10 + front[2] / 2, 10 + front[3] / 2, front[0], 15)}`);
}

// 在 5×4 格子裡長出 n 格相連的形狀。
function blob(n) {
  const cells = new Set(['1,1']);
  while (cells.size < n) {
    const [x, y] = pick([...cells]).split(',').map(Number);
    const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < 5 && ny >= 0 && ny < 4) cells.add(`${nx},${ny}`);
  }
  return [...cells].map(s => s.split(',').map(Number));
}
function gridPic(shapes) {
  const u = 22;
  let out = '';
  shapes.forEach(([cells, color, label], k) => {
    const ox = 6 + k * (5 * u + 24);
    for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++)
      out += `<rect x="${ox + x * u}" y="${6 + y * u}" width="${u}" height="${u}" fill="#fff" stroke="#adb5bd" stroke-width="1"/>`;
    for (const [x, y] of cells) out += `<rect x="${ox + x * u}" y="${6 + y * u}" width="${u}" height="${u}" fill="${color}" stroke="${K}" stroke-width="1.5"/>`;
    out += txt(ox + 2.5 * u, 4 * u + 22, label, 14);
  });
  return svg(12 + shapes.length * (5 * u + 24), 4 * u + 34, out);
}

/* ───────── 翰林二上 ───────── */

// 一、200 以內的數
const u1 = [
  () => {
    const n = pick([R(100, 199), R(100, 199), R(20, 99), 200]);
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
    const parts = [h && `${h} 個百`, t && `${t} 個十`, o && `${o} 個一`].filter(Boolean).join('、');
    return {
      p: `${parts}，合起來是多少？`, kind: 'num', calc: `${n}`,
      opts: numChoices(n, [h * 100 + o * 10 + t, t * 100 + h * 10 + o, h + t + o, n + 10, n - 100], { lo: 1, hi: 300 }),
    };
  },
  () => {
    const n = R(101, 199), t = Math.floor(n / 10) % 10, o = n % 10;
    return {
      p: `「${cnNum(n)}」寫成數字是多少？`, kind: 'num', calc: `${n}`,
      opts: numChoices(n, [1000 + t * 10 + o, 100 + o * 10 + t, 10 + t + o, n + 10], { lo: 1, hi: 2000 }),
      say: `${cnNum(n)}，寫成數字是多少`,
    };
  },
  ({ b }) => {
    const step = pick(b === 1 ? [1, 10] : [1, 2, 5, 10]);
    const start = step === 1 ? pick([R(95, 98), R(105, 190)]) : step === 10 ? R(2, 16) * 10 : R(18, 34) * step;
    const seq = [start, start + step, start + 2 * step], ans = start + 3 * step;
    if (ans > 200) return u1[0]({ b });
    return {
      p: `${seq.join('、')}、？`, big: true, kind: 'num', calc: `${ans}`,
      opts: numChoices(ans, [ans + step, ans - 1, start + 2 * step + 10, ans + 10], { lo: 1, hi: 210 }),
      say: `${seq.join('、')}，下一個是多少`,
    };
  },
  () => {
    let ds;
    do ds = [1, R(0, 9), R(0, 9)]; while (ds[1] === ds[2]);
    const a = ds[0] * 100 + ds[1] * 10 + ds[2], c = ds[0] * 100 + ds[2] * 10 + ds[1], d = ds[1] * 10 + ds[2];
    const nums = [a, c, d], big = Math.random() < 0.5;
    const ans = big ? Math.max(...nums) : Math.min(...nums);
    return { p: `哪一個數最${big ? '大' : '小'}？`, kind: 'num', opts: choices(ans, shuf(nums), 3) };
  },
  () => {
    const n100 = R(0, 1), n50 = R(0, 1), n10 = R(0, 4), n5 = R(0, 1), n1 = R(0, 4);
    const n = n100 * 100 + n50 * 50 + n10 * 10 + n5 * 5 + n1;
    if (n < 10) return u1[0]({ b: 1 });
    return {
      p: '一共是多少元？', pic: coinsPic(n100, n50, n10, n5, n1), kind: 'num', calc: `${n}`,
      opts: numChoices(n, [n100 + n50 + n10 + n5 + n1, n - 50 + 5, n + 10, n - 10], { lo: 1, hi: 300 }),
    };
  },
  () => {
    const price = R(2, 9) * 10 + R(1, 9), ans = Math.ceil(price / 10);
    return { p: `買一個 ${price} 元的玩具，只用 10 元硬幣付，最少要拿幾個？`, kind: 'num', calc: `${ans}`, opts: numChoices(ans, [ans - 1, ans + 1, price % 10], { lo: 1, hi: 20 }) };
  },
];

// 二、二位數的加減法
function addPair2(b) {
  for (let i = 0; i < 300; i++) {
    const a = R(11, 89), c = R(11, 89), s = a + c;
    const carry = a % 10 + c % 10 >= 10;
    if (b === 1 && !carry && s <= 99) return [a, c];
    if (b === 2 && carry && s <= 99) return [a, c];
    if (b === 3 && carry && s <= 180) return [a, c];
  }
  return [38, 45];
}
function subPair2(b) {
  for (let i = 0; i < 300; i++) {
    const a = b === 3 ? R(30, 180) : R(30, 99), c = R(11, Math.min(a - 5, 99));
    const borrow = a % 10 < c % 10;
    if (b === 1 ? !borrow : borrow) return [a, c];
  }
  return [72, 38];
}
const noCarry2 = (a, c) => a + c - 10; // 忘了進位：少 10
const flipSub2 = (a, c) => Math.abs(Math.floor(a / 10) % 10 - Math.floor(c / 10)) * 10 + Math.abs(a % 10 - c % 10) + (a >= 100 ? 100 : 0);

const u2 = [
  ({ b }) => {
    const [a, c] = addPair2(b), ans = a + c;
    return { p: `${a}＋${c}＝？`, big: true, kind: 'num', calc: `${a}+${c}`, opts: numChoices(ans, [noCarry2(a, c), ans + 10, ans - 1, ans + 1], { lo: 1, hi: 200 }), say: `${a}加${c}等於多少` };
  },
  ({ b }) => {
    const [a, c] = subPair2(b), ans = a - c;
    return { p: `${a}－${c}＝？`, big: true, kind: 'num', calc: `${a}-${c}`, opts: numChoices(ans, [flipSub2(a, c), ans + 10, ans - 10, ans + 1], { lo: 0, hi: 200 }), say: `${a}減${c}等於多少` };
  },
  ({ b }) => {
    const add = Math.random() < 0.5;
    const [a, c] = add ? addPair2(Math.min(b, 2)) : subPair2(Math.min(b, 2));
    const v = add ? a + c : a - c, n = Math.max(0, v + pick([0, R(1, 9), -R(1, 9), 10, -10]));
    const ans = v > n ? '＞' : v < n ? '＜' : '＝';
    return { p: `${a}${add ? '＋' : '－'}${c} ○ ${n}`, big: true, kind: 'sym', opts: choices(ans, ['＞', '＜', '＝'], 3), say: `${a}${add ? '加' : '減'}${c}和${n}比，圓圈裡要填什麼` };
  },
  ({ b }) => {
    const [a, c] = addPair2(b), ans = a + c;
    const [thing, unit] = pick([['張貼紙', '張'], ['塊積木', '塊'], ['顆彈珠', '顆']]);
    return { p: `哥哥有 ${a} ${thing}，弟弟有 ${c} ${unit}。兩個人一共有幾${unit}？`, kind: 'num', calc: `${a}+${c}`, opts: numChoices(ans, [noCarry2(a, c), Math.abs(a - c), ans + 10], { lo: 0, hi: 200 }) };
  },
  ({ b }) => {
    const [a, c] = subPair2(b), ans = a - c;
    const [thing, unit, verb] = pick([['塊積木', '塊', '用掉'], ['元', '元', '花掉'], ['顆糖果', '顆', '吃掉']]);
    return { p: `有 ${a} ${thing}，${verb} ${c} ${unit}，還剩幾${unit}？`, kind: 'num', calc: `${a}-${c}`, opts: numChoices(ans, [a + c, flipSub2(a, c), ans + 10], { lo: 0, hi: 300 }) };
  },
];

// 三、認識公分
const u3 = [
  () => {
    const [x, y] = shuf(['鉛筆', '蠟筆', '彩色筆', '尺', '橡皮擦']), a = R(4, 12), c = R(2, a - 1);
    return { p: `${x}有 ${a} 個迴紋針長，${y}有 ${c} 個迴紋針長。${x}比${y}長幾個迴紋針？`, kind: 'num', calc: `${a}-${c}`, opts: numChoices(a - c, [a + c, a, c], { lo: 0, hi: 30 }) };
  },
  () => pick([
    { p: '用大迴紋針和小迴紋針量同一條繩子，哪一種量出來的個數比較多？', kind: 'txt', opts: choices('小迴紋針', ['大迴紋針', '一樣多'], 3) },
    { p: '小明用手掌量桌子是 6 個手掌，爸爸量是 4 個手掌。為什麼不一樣？', kind: 'txt', opts: choices('兩個人的手掌不一樣大', ['桌子變長了', '爸爸量錯了'], 3) },
  ]),
  ({ b }) => {
    const len = R(2, 9), start = b === 1 ? 0 : R(0, 12 - len);
    return {
      p: '黃色紙條長幾公分？', pic: rulerPic(start, len), kind: 'num', calc: `${len}`,
      opts: numChoices(len, [start + len, len + 1, len - 1], { lo: 1, hi: 12 }),
    };
  },
  () => {
    const a = R(3, 15), c = R(2, 15), add = Math.random() < 0.5 || a <= c;
    return add
      ? { p: `${a} 公分＋${c} 公分＝？公分`, kind: 'num', calc: `${a}+${c}`, opts: numChoices(a + c, [Math.abs(a - c), a + c + 1, a + c - 1], { lo: 0, hi: 50 }) }
      : { p: `${a} 公分－${c} 公分＝？公分`, kind: 'num', calc: `${a}-${c}`, opts: numChoices(a - c, [a + c, a - c + 1, a - c - 1], { lo: 0, hi: 50 }) };
  },
  () => {
    const a = R(8, 20), c = R(3, a - 2);
    return pick([
      { p: `紅線長 ${a} 公分，藍線長 ${c} 公分。紅線比藍線長幾公分？`, kind: 'num', calc: `${a}-${c}`, opts: numChoices(a - c, [a + c, a, c], { lo: 0, hi: 50 }) },
      { p: `把 ${a} 公分和 ${c} 公分的兩條緞帶接起來，一共長幾公分？`, kind: 'num', calc: `${a}+${c}`, opts: numChoices(a + c, [a - c, a + c + 1, a + c - 10], { lo: 0, hi: 50 }) },
    ]);
  },
];

// 四、加減應用
const u4 = [
  ({ b }) => {
    const [a, c] = addPair2(Math.min(b, 2)), s = a + c;
    return pick([
      { p: `□＋${c}＝${s}`, big: true, kind: 'num', calc: `${s}-${c}`, opts: numChoices(a, [s + c, a + 10, a - 10, a + 1], { lo: 0, hi: 200 }), say: `多少加${c}等於${s}` },
      { p: `${a}＋□＝${s}`, big: true, kind: 'num', calc: `${s}-${a}`, opts: numChoices(c, [s + a, c + 10, c - 10, c + 1], { lo: 0, hi: 200 }), say: `${a}加多少等於${s}` },
    ]);
  },
  ({ b }) => {
    const [a, c] = subPair2(Math.min(b, 2)), d = a - c;
    return pick([
      { p: `□－${c}＝${d}`, big: true, kind: 'num', calc: `${d}+${c}`, opts: numChoices(a, [Math.abs(d - c), a + 10, a - 10], { lo: 0, hi: 200 }), say: `多少減${c}等於${d}` },
      { p: `${a}－□＝${d}`, big: true, kind: 'num', calc: `${a}-${d}`, opts: numChoices(c, [a + d, c + 10, c - 10], { lo: 0, hi: 200 }), say: `${a}減多少等於${d}` },
    ]);
  },
  ({ b }) => {
    if (Math.random() < 0.5) {
      const [a, c] = subPair2(Math.min(b, 2)), d = a - c;
      return { p: `${a}－${c}＝${d}，可以用哪一個算式驗算？`, kind: 'txt', opts: choices(`${d}＋${c}＝${a}`, [`${a}＋${c}＝${a + c}`, `${a}＋${d}＝${a + d}`], 3) };
    }
    const [a, c] = addPair2(Math.min(b, 2)), s = a + c;
    return { p: `${a}＋${c}＝${s}，可以用哪一個算式驗算？`, kind: 'txt', opts: choices(`${s}－${c}＝${a}`, [`${s}＋${c}＝${s + c}`, `${s}＋${a}＝${s + a}`], 3) };
  },
  ({ b }) => {
    const [a, c] = addPair2(Math.min(b, 2)), s = a + c;
    return { p: `${a}＋${c}＝${s}，那 ${s}－${c}＝？`, kind: 'num', calc: `${s}-${c}`, opts: numChoices(a, [s + c, c, a + 10], { lo: 0, hi: 200 }) };
  },
  () => {
    const left = R(15, 50), gave = R(8, 30), ans = left + gave;
    return pick([
      { p: `哥哥給了弟弟 ${gave} 張貼紙，還剩 ${left} 張。哥哥原來有幾張？`, kind: 'num', calc: `${left}+${gave}`, opts: numChoices(ans, [Math.abs(left - gave), left, ans + 10], { lo: 0, hi: 200 }) },
      { p: `媽媽又買了 ${gave} 顆蘋果，現在有 ${ans} 顆。原來有幾顆？`, kind: 'num', calc: `${ans}-${gave}`, opts: numChoices(left, [ans + gave, gave, left + 10], { lo: 0, hi: 200 }) },
    ]);
  },
];

// 五、容量
const BOTTLES = [['水壺', '#4dabf7'], ['水瓶', '#20c997'], ['茶壺', '#f783ac'], ['臉盆', '#9775fa'], ['水桶', '#ff922b']];
const u5 = [
  () => {
    const [[x, cx], [y, cy]] = shuf(BOTTLES), a = R(2, 8), same = Math.random() < 0.12, c = same ? a : pick([a + R(1, 3), Math.max(1, a - R(1, 3))]);
    const ans = a > c ? x : a < c ? y : '一樣多';
    return { p: '用同樣的杯子裝水。哪一個裝得比較多？', pic: cupsPic([[x, a, cx], [y, c, cy]]), kind: 'txt', opts: choices(ans, [x, y, '一樣多'], 3) };
  },
  () => {
    const [[x, cx], [y, cy]] = shuf(BOTTLES), a = R(4, 9), c = R(2, a - 1);
    return { p: `${x}比${y}多裝幾杯水？`, pic: cupsPic([[x, a, cx], [y, c, cy]]), kind: 'num', calc: `${a}-${c}`, opts: numChoices(a - c, [a + c, a, c], { lo: 0, hi: 20 }) };
  },
  () => {
    const over = Math.random() < 0.5;
    return { p: `把甲瓶裝滿水，倒進空的乙瓶，${over ? '水滿出來了' : '乙瓶還沒有滿'}。哪一瓶裝得比較多？`, kind: 'txt', opts: choices(over ? '甲瓶' : '乙瓶', [over ? '乙瓶' : '甲瓶', '一樣多'], 3) };
  },
  () => ({ p: '用大杯子和小杯子量同一個水壺，哪一種杯子量出來的杯數比較多？', kind: 'txt', opts: choices('小杯子', ['大杯子', '一樣多'], 3) }),
  () => {
    const [x, y, z] = shuf(BOTTLES.map(b => b[0])), most = Math.random() < 0.5;
    return { p: `${x}比${y}裝得多，${y}比${z}裝得多。哪一個裝得最${most ? '多' : '少'}？`, kind: 'txt', opts: choices(most ? x : z, shuf([y, most ? z : x]), 3) };
  },
];

// 六、加減兩步驟
const u6 = [
  () => {
    const a = R(12, 40), c = R(5, 25), d = R(5, Math.max(5, Math.min(25, 99 - a - c))), ans = a + c + d;
    return { p: `停車場有 ${a} 輛車，開進來 ${c} 輛，又開進來 ${d} 輛。現在有幾輛車？`, kind: 'num', calc: `${a}+${c}+${d}`, opts: numChoices(ans, [a + c, a + d, ans - 10, ans + 10], { lo: 0, hi: 200 }) };
  },
  () => {
    const a = R(50, 99), c = R(5, 25), d = R(5, a - c - 5), ans = a - c - d;
    return { p: `小華有 ${a} 元，買鉛筆花了 ${c} 元，又買餅乾花了 ${d} 元。還剩幾元？`, kind: 'num', calc: `${a}-${c}-${d}`, opts: numChoices(ans, [a - c, a - d, a - c + d, ans + 10], { lo: 0, hi: 200 }) };
  },
  () => {
    const a = R(20, 45), c = R(5, a - 5), d = R(5, 30), ans = a - c + d;
    return { p: `公車上有 ${a} 人，下車 ${c} 人，又上車 ${d} 人。現在車上有幾人？`, kind: 'num', calc: `${a}-${c}+${d}`, opts: numChoices(ans, [a - c - d, a + c + d, a - c, ans + 10], { lo: 0, hi: 200 }) };
  },
  () => {
    const a = R(15, 40), c = R(10, 30), d = R(5, a + c - 5), ans = a + c - d;
    return { p: `樹上有 ${a} 隻鳥，飛來 ${c} 隻，又飛走 ${d} 隻。樹上還有幾隻鳥？`, kind: 'num', calc: `${a}+${c}-${d}`, opts: numChoices(ans, [a + c + d, a + c, a - c + d, ans + 10], { lo: 0, hi: 200 }) };
  },
  ({ b }) => {
    if (b < 3) return u6[R(0, 3)]({ b });
    const a = R(20, 60), c = R(10, 30), d = R(5, a + c - 5), ans = a + c - d;
    return { p: `${a}＋${c}－${d}＝？`, big: true, kind: 'num', calc: `${a}+${c}-${d}`, opts: numChoices(ans, [a + c + d, a - c + d, ans + 10, ans - 10], { lo: 0, hi: 200 }), say: `${a}加${c}減${d}等於多少` };
  },
];

// 七、九：乘法。大部分是九九，再加上「幾的幾倍」和應用題。
const STORY = {
  2: ['每隻兔子有 2 隻耳朵', '隻兔子有幾隻耳朵'], 3: ['每台三輪車有 3 個輪子', '台三輪車有幾個輪子'],
  4: ['每台小汽車有 4 個輪胎', '台小汽車有幾個輪胎'], 5: ['每隻手有 5 根手指', '隻手有幾根手指'],
  6: ['每盒有 6 顆蛋', '盒有幾顆蛋'], 7: ['每個星期有 7 天', '個星期是幾天'],
  8: ['每隻章魚有 8 隻腳', '隻章魚有幾隻腳'], 9: ['每盒有 9 顆巧克力', '盒有幾顆巧克力'],
};
const timesUnit = tables => [
  ({ b, state }) => { const [x, y] = pickFact(tables, state); return timesQ(x, y, { missing: b === 3 && Math.random() < 0.25 }); },
  ({ state }) => { const [x, y] = pickFact(tables, state); return timesQ(x, y); },
  ({ state }) => { const [x, y] = pickFact(tables, state); return timesQ(x, y); },
  () => {
    const e = pick(tables), g = R(2, 9);
    if (e === g) return timesQ(e, g);
    return Math.random() < 0.5
      ? { p: '這是幾的幾倍？', pic: groupsPic(e, g), kind: 'txt', opts: choices(`${e} 的 ${g} 倍`, [`${g} 的 ${e} 倍`, `${e} 的 ${g + 1} 倍`], 3) }
      : { p: `${e} 的 ${g} 倍是多少？`, kind: 'num', calc: `${e}*${g}`, key: `${e}×${g}`, opts: numChoices(e * g, [e + g, e * (g + 1), e * (g - 1)], { lo: 1, hi: 90 }), hint: groupsPic(e, g) };
  },
  ({ state }) => {
    const [e, g] = pickFact(tables, state), [each, ask] = STORY[e];
    return { p: `${each}，${g} ${ask}？`, kind: 'num', calc: `${e}*${g}`, key: `${e}×${g}`, opts: numChoices(e * g, [e + g, e * (g + 1), e * (g - 1), (e + 1) * g], { lo: 1, hi: 90 }), hint: groupsPic(e, g) };
  },
];

// 八、時間
const fmt = (h, m) => (m === 0 ? `${h} 點整` : `${h} 點 ${m} 分`);
const next = h => (h % 12) + 1;
const prev = h => (h === 1 ? 12 : h - 1);
const u8 = [
  ({ b }) => {
    const h = R(1, 12), m = b === 1 ? pick([0, 30, R(1, 11) * 5]) : b === 2 ? R(0, 11) * 5 : R(1, 59);
    const wrong = [
      m >= 30 ? fmt(next(h), m) : fmt(prev(h), m),          // 時針快到下一個數字，看錯成下一點
      m % 5 === 0 && m ? `${h} 點 ${m / 5} 分` : fmt(h, (m + 5) % 60), // 分針指著 5 就說 5 分
      fmt(Math.round(m / 5) || 12, (h * 5) % 60),            // 長短針看反
      fmt(h, (m + 10) % 60),
    ];
    return { p: '鐘面上是幾點幾分？', pic: clockPic(h, m), kind: 'txt', opts: choices(fmt(h, m), wrong, 4), say: '鐘面上是幾點幾分' };
  },
  ({ b }) => {
    const h = R(1, 11), m = b === 1 ? pick([0, 30]) : R(1, 11) * 5;
    const sw = Math.round(m / 5) || 12;
    const others = [[next(h), m], [sw, (h * 5) % 60], [h, (m + 30) % 60]]
      .filter(([hh, mm]) => !(hh === h && mm === m))
      .filter(([hh, mm], i, a) => a.findIndex(([h2, m2]) => h2 === hh && m2 === mm) === i)
      .slice(0, 2);
    return { p: `哪一個鐘面是 ${fmt(h, m)}？`, kind: 'pic', opts: [clockPic(h, m, 120), ...others.map(([hh, mm]) => clockPic(hh, mm, 120))] };
  },
  () => pick([
    { p: '鐘面上的長針叫什麼？', kind: 'txt', opts: choices('分針', ['時針', '秒針'], 3) },
    { p: '鐘面上的短針叫什麼？', kind: 'txt', opts: choices('時針', ['分針', '秒針'], 3) },
    { p: '分針走 1 大格，是幾分鐘？', kind: 'num', calc: '5', opts: choices(5, [1, 10, 60]) },
    { p: '分針走一圈，是幾分鐘？', kind: 'num', calc: '60', opts: choices(60, [12, 100, 30]) },
    { p: '時針從 3 走到 4，經過了幾小時？', kind: 'num', calc: '1', opts: choices(1, [4, 5, 60]) },
    { p: '鐘面上有幾個數字？', kind: 'num', calc: '12', opts: choices(12, [10, 60, 24]) },
  ]),
  ({ b }) => {
    const h = R(1, b === 3 ? 12 : 8), k = R(1, b === 3 ? 6 : 4);
    const end = ((h + k - 1) % 12) + 1;
    return Math.random() < 0.5
      ? { p: `從 ${h} 點整到 ${end} 點整，經過了幾小時？`, pic: `<div class="pics">${clockPic(h, 0, 140)}${clockPic(end, 0, 140)}</div>`, kind: 'num', calc: `${k}`, opts: numChoices(k, [k + 1, k - 1, h + end], { lo: 1, hi: 24 }) }
      : { p: `現在是 ${h} 點整，再過 ${k} 小時是幾點？`, pic: clockPic(h, 0, 160), kind: 'txt', opts: choices(`${end} 點整`, [`${next(end)} 點整`, `${prev(end)} 點整`, `${h} 點 ${k} 分`], 4) };
  },
];

// 十、面的大小比較
const u10 = [
  () => {
    const bigFirst = Math.random() < 0.5;
    return { p: '把甲、乙兩張紙疊在一起。哪一張比較大？', pic: overlapPic(bigFirst), kind: 'txt', opts: choices(bigFirst ? '甲' : '乙', [bigFirst ? '乙' : '甲', '一樣大'], 3) };
  },
  () => {
    const a = R(4, 12);
    return { p: '紅色的面有幾格？', pic: gridPic([[blob(a), '#ff8787', '紅色']]), kind: 'num', calc: `${a}`, opts: numChoices(a, [a + 1, a - 1, a + 2], { lo: 1, hi: 20 }) };
  },
  () => {
    const a = R(4, 12), same = Math.random() < 0.15, c = same ? a : pick([a + R(1, 4), Math.max(3, a - R(1, 4))]);
    const ans = a > c ? '紅色' : a < c ? '藍色' : '一樣大';
    return { p: '用格子比一比。哪一個面比較大？', pic: gridPic([[blob(a), '#ff8787', '紅色'], [blob(c), '#74c0fc', '藍色']]), kind: 'txt', opts: choices(ans, ['紅色', '藍色', '一樣大'], 3) };
  },
  () => {
    const a = R(6, 14), c = R(3, a - 1);
    return { p: '紅色的面比藍色的面大幾格？', pic: gridPic([[blob(a), '#ff8787', '紅色'], [blob(c), '#74c0fc', '藍色']]), kind: 'num', calc: `${a}-${c}`, opts: numChoices(a - c, [a + c, a, c], { lo: 0, hi: 30 }) };
  },
];

/* ───────── 對手（單元） ─────────
   翰林二上十個單元。家長在家長頁設定學校教到哪一個單元。 */
export const UNITS = [
  { id: 'u1', zone: '二上', no: 1, name: '200 以內的數', foe: '百塊巨像', color: '#2f9e44', head: 'box', mark: '200', gen: u1 },
  { id: 'u2', zone: '二上', no: 2, name: '二位數的加減法', foe: '進退位飛碟', color: '#e8590c', head: 'antenna', mark: '±', gen: u2 },
  { id: 'u3', zone: '二上', no: 3, name: '認識公分', foe: '捲尺長蛇', color: '#0ca678', head: 'dome', mark: '尺', gen: u3 },
  { id: 'u4', zone: '二上', no: 4, name: '加減應用', foe: '驗算偵探機', color: '#1c7ed6', head: 'antenna', mark: '驗', gen: u4 },
  { id: 'u5', zone: '二上', no: 5, name: '容量', foe: '水桶巨人', color: '#15aabf', head: 'dome', mark: '杯', gen: u5 },
  { id: 'u6', zone: '二上', no: 6, name: '加減兩步驟', foe: '雙步機甲', color: '#5c7cfa', head: 'box', mark: '2步', gen: u6 },
  { id: 'u7', zone: '二上', no: 7, name: '乘法（一）2、5、4、8', foe: '八輪坦克', color: '#fab005', head: 'box', mark: '×1', tables: [2, 5, 4, 8], gen: timesUnit([2, 5, 4, 8]) },
  { id: 'u8', zone: '二上', no: 8, name: '時間', foe: '時鐘怪', color: '#f08c00', head: 'antenna', mark: '鐘', gen: u8 },
  { id: 'u9', zone: '二上', no: 9, name: '乘法（二）3、6、7、9', foe: '九頭積木龍', color: '#7950f2', head: 'horns', mark: '×2', tables: [3, 6, 7, 9], gen: timesUnit([3, 6, 7, 9]) },
  { id: 'u10', zone: '二上', no: 10, name: '面的大小比較', foe: '方塊魔方人', color: '#ae3ec9', head: 'horns', mark: '面', gen: u10 },
];
export const BOSS = { id: 'boss', zone: '魔王', no: 99, name: '全部總複習', foe: '黑磚魔王', color: '#343a40', head: 'boss', mark: '★' };

export const unitById = id => (id === 'boss' ? BOSS : UNITS.find(u => u.id === id));

// 出一題。recent 是這一場剛出過的題目文字，盡量不重複。
export function genQ(U, b, state, recent = [], openUnits = UNITS) {
  let q;
  for (let i = 0; i < 8; i++) {
    const src = U.id === 'boss' ? pick(openUnits) : U;
    q = pick(src.gen)({ b, state });
    if (!recent.includes(q.p)) break;
  }
  return q;
}
