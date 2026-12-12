// 翰林二下十個單元的題目。下學期（2027 年 2 月）用：遊戲現在只載入二上（units.js），
// 要換學期時把這裡的 UNITS_2B 接到 units.js 的 UNITS。測試一直有在跑這些題目。
import {
  BIG_MONTHS, CN, K, KS, MONTH_DAYS, R, SHAPE_FILL, SMALL_MONTHS, WEEK, balancePic, boxPic, calendarPic, choices, cnNum,
  fracPic, groupsPic, moneyPic, numChoices, pick, pilePic, polyPic, rectPic, shuf, svg, trianglePic, txt,
} from './qkit.js';


// 一、1000 以內的數
const u1 = [
  () => {
    const h = R(1, 9), t = R(0, 9), o = R(0, 9), n = h * 100 + t * 10 + o;
    return {
      p: `${h} 個百、${t} 個十、${o} 個一，合起來是多少？`, kind: 'num', calc: `${n}`,
      opts: numChoices(n, [h * 100 + o * 10 + t, t * 100 + h * 10 + o, o * 100 + t * 10 + h, n + 100, n - 10], { lo: 1, hi: 999 }),
    };
  },
  () => {
    const n = R(1, 9) * 100 + pick([0, R(1, 9) * 10]) + pick([0, R(1, 9)]);
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
    return {
      p: `「${cnNum(n)}」寫成數字是多少？`, kind: 'num', calc: `${n}`,
      opts: numChoices(n, [h * 1000 + t * 10 + o, h * 100 + o * 10 + t, h * 10 + t + o, h * 100 + (t || o) * 10, n + 100], { lo: 1, hi: 9999 }),
      say: `${cnNum(n)}，寫成數字是多少`,
    };
  },
  () => {
    let ds;
    do ds = [R(1, 9), R(1, 9), R(1, 9)]; while (new Set(ds).size < 3);
    const n = ds.join(''), pos = R(0, 2), d = ds[pos];
    const names = ['百位', '十位', '個位'];
    if (Math.random() < 0.5)
      return { p: `${n} 的「${d}」在哪一位？`, kind: 'txt', opts: choices(names[pos], names.filter((_, i) => i !== pos), 3) };
    const vals = [d * 100, d * 10, d];
    return { p: `${n} 的「${d}」代表多少？`, kind: 'num', calc: `${vals[pos]}`, opts: choices(vals[pos], vals.filter((_, i) => i !== pos), 3) };
  },
  () => {
    const a = R(101, 999);
    let b = Math.random() < 0.12 ? a : pick([a + R(1, 9), a - R(1, 9), a + R(1, 9) * 10, a - R(1, 9) * 10, Number(String(a).split('').reverse().join(''))]);
    if (b < 100 || b > 999) b = a + 1;
    const ans = a > b ? '＞' : a < b ? '＜' : '＝';
    return { p: `${a} ○ ${b}`, big: true, kind: 'sym', opts: choices(ans, ['＞', '＜', '＝'], 3), say: `${a}和${b}比，圓圈裡要填什麼` };
  },
  () => {
    const n500 = R(0, 1), n100 = R(n500 ? 0 : 1, 4), n10 = R(0, 5), n1 = R(0, 4);
    const n = n500 * 500 + n100 * 100 + n10 * 10 + n1;
    return {
      p: '一共是多少元？', pic: moneyPic(n500, n100, n10, n1), kind: 'num', calc: `${n}`,
      opts: numChoices(n, [n500 * 100 + n100 * 100 + n10 * 10 + n1, n - 100, n + 10, n500 + n100 + n10 + n1], { lo: 1, hi: 999 }),
    };
  },
  () => {
    const [big, small, ans] = pick([[1000, 100, 10], [500, 100, 5], [100, 10, 10], [1000, 500, 2]]);
    return {
      p: `1 張 ${big} 元，可以換幾${small === 10 ? '個 10 元硬幣' : `張 ${small} 元`}？`, kind: 'num', calc: `${big}/${small}`,
      opts: numChoices(ans, [100, 5, 10, 50, 2, 1], { lo: 1, hi: 100, n: 3 }),
    };
  },
  ({ b }) => {
    const step = pick(b === 1 ? [10, 100] : [1, 10, 100]);
    const start = step === 100 ? R(1, 6) * 100 + R(0, 9) * 10 : R(10, 96) * 10 - (step === 1 ? R(0, 3) : 0);
    const seq = [start, start + step, start + 2 * step], ans = start + 3 * step;
    if (ans > 1000) return u1[0]();
    return {
      p: `${seq.join('、')}、？`, big: true, kind: 'num', calc: `${ans}`,
      opts: numChoices(ans, [ans + step, ans - step + 1, start + 2 * step + (step === 100 ? 10 : step * 10)], { lo: 1, hi: 1000 }),
      say: `${seq.join('、')}，下一個是多少`,
    };
  },
  () => {
    const n = pick([999, 990, 900, R(100, 989)]), d = n >= 990 ? 1000 - n : pick([1, 10]);
    const ans = n + d;
    return { p: `比 ${n} 多 ${d} 是多少？`, kind: 'num', calc: `${ans}`, opts: numChoices(ans, [n + d * 10, n - d, ans === 1000 ? 1100 : ans + 100], { lo: 1, hi: 10000 }) };
  },
];

// 二、重量
const THINGS = ['西瓜', '鳳梨', '蘋果', '香蕉', '書包', '鉛筆盒', '水壺', '字典', '玩具車', '積木桶'];
const u2 = [
  () => {
    const [x, y] = shuf(THINGS), tilt = pick([-1, 1]), light = Math.random() < 0.4;
    const heavy = tilt < 0 ? x : y, other = tilt < 0 ? y : x;
    return {
      p: `天平往下的那邊比較重。哪一個比較${light ? '輕' : '重'}？`, pic: balancePic(x, y, tilt), kind: 'txt',
      opts: choices(light ? other : heavy, [light ? heavy : other, '一樣重'], 3),
    };
  },
  () => {
    const [x, y, z] = shuf(THINGS), most = Math.random() < 0.5;
    return {
      p: `${x}比${y}重，${y}比${z}重。哪一個最${most ? '重' : '輕'}？`,
      pic: `<div class="pics">${balancePic(x, y, -1)}${balancePic(y, z, -1)}</div>`, kind: 'txt',
      opts: choices(most ? x : z, shuf([y, most ? z : x]), 3),
    };
  },
  () => {
    const [x, y] = shuf(THINGS), a = R(4, 15), c = R(2, a - 1);
    return {
      p: `${x}和 ${a} 個積木一樣重，${y}和 ${c} 個積木一樣重。${x}比${y}重幾個積木？`,
      pic: `<div class="pics">${balancePic(x, `${a} 個積木`, 0)}${balancePic(y, `${c} 個積木`, 0)}</div>`, kind: 'num', calc: `${a}-${c}`,
      opts: numChoices(a - c, [a + c, a, c], { lo: 0, hi: 40 }),
    };
  },
  () => {
    const [x, y] = shuf(THINGS), a = R(3, 12), same = Math.random() < 0.15, c = same ? a : pick([a + R(1, 4), Math.max(1, a - R(1, 4))]);
    const ans = a > c ? x : a < c ? y : '一樣重';
    return { p: `${x}和 ${a} 個積木一樣重，${y}和 ${c} 個積木一樣重。哪一個比較重？`, kind: 'txt', opts: choices(ans, [x, y, '一樣重'], 3) };
  },
];

// 三、加加減減
const digits = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
function addPair(b) {
  for (let i = 0; i < 200; i++) {
    const a = R(105, 789), c = R(105, 999 - a);
    if (c < 100) continue;
    const [a1, a2, a3] = digits(a), [c1, c2, c3] = digits(c);
    const carries = (a3 + c3 >= 10) + (a2 + c2 + (a3 + c3 >= 10 ? 1 : 0) >= 10);
    if (b === 1 && carries === 1) return [a, c];
    if (b >= 2 && carries >= (b === 3 ? 2 : 1)) return [a, c];
  }
  return [258, 367];
}
function subPair(b) {
  for (let i = 0; i < 200; i++) {
    const a = R(200, 999), c = R(100, a - 10);
    const [a1, a2, a3] = digits(a), [c1, c2, c3] = digits(c);
    const borrow3 = a3 < c3, borrow2 = a2 - (borrow3 ? 1 : 0) < c2;
    const borrows = borrow3 + borrow2;
    if (borrows === 1 && (b === 1 ? borrow3 : true)) return [a, c];
  }
  return [523, 218];
}
// 直式忘記進位：每一位各加各的。
const noCarry = (a, c) => digits(a).map((d, i) => (d + digits(c)[i]) % 10).reduce((s, d) => s * 10 + d, 0);
// 退位常見錯：每一位大減小。
const flipSub = (a, c) => digits(a).map((d, i) => Math.abs(d - digits(c)[i])).reduce((s, d) => s * 10 + d, 0);

const u3 = [
  ({ b }) => {
    const [a, c] = addPair(b), ans = a + c;
    return { p: `${a}＋${c}＝？`, big: true, kind: 'num', calc: `${a}+${c}`, opts: numChoices(ans, [noCarry(a, c), ans - 10, ans - 100, ans + 10, ans + 100], { lo: 100, hi: 999 }), say: `${a}加${c}等於多少` };
  },
  ({ b }) => {
    const [a, c] = subPair(b), ans = a - c;
    return { p: `${a}－${c}＝？`, big: true, kind: 'num', calc: `${a}-${c}`, opts: numChoices(ans, [flipSub(a, c), ans + 10, ans - 10, ans + 100], { lo: 0, hi: 999 }), say: `${a}減${c}等於多少` };
  },
  ({ b }) => {
    const [a, c] = addPair(b), ans = a + c;
    const [who, thing, unit] = pick([['圖書館', '本書', '本'], ['積木城', '塊積木', '塊'], ['商店', '張貼紙', '張'], ['果園', '顆橘子', '顆']]);
    return { p: `${who}有 ${a} ${thing}，又送來 ${c} ${unit}。現在一共有幾${unit}？`, kind: 'num', calc: `${a}+${c}`, opts: numChoices(ans, [noCarry(a, c), a - c, ans + 10, ans - 100], { lo: 1, hi: 999 }) };
  },
  ({ b }) => {
    const [a, c] = subPair(b), ans = a - c;
    const [thing, unit, verb] = pick([['積木', '塊', '用掉'], ['元', '元', '花掉'], ['張貼紙', '張', '送出']]);
    return { p: `有 ${a} ${thing}，${verb} ${c} ${unit}，還剩幾${unit}？`, kind: 'num', calc: `${a}-${c}`, opts: numChoices(ans, [a + c, flipSub(a, c), ans + 10], { lo: 0, hi: 2000 }) };
  },
  ({ b }) => {
    const [a, c] = subPair(b), ans = a - c;
    const [x, y] = pick([['哥哥', '弟弟'], ['紅隊', '藍隊'], ['英雄', '機器人']]);
    return { p: `${x}有 ${a} 分，${y}有 ${c} 分。${x}比${y}多幾分？`, kind: 'num', calc: `${a}-${c}`, opts: numChoices(ans, [a + c, flipSub(a, c), ans - 10], { lo: 0, hi: 2000 }) };
  },
  () => {
    const near = () => R(1, 5) * 100 + pick([-3, -2, -1, 1, 2, 3]);
    let a = near(), c = near();
    if (a < 100) a += 100;
    const ans = Math.round(a / 100) * 100 + Math.round(c / 100) * 100;
    const add = Math.random() < 0.6 || ans - 2 * Math.round(c / 100) * 100 <= 0;
    if (!add && a < c) [a, c] = [c, a];
    const est = add ? ans : Math.round(a / 100) * 100 - Math.round(c / 100) * 100;
    if (est <= 0) return u3[0]({ b: 1 });
    return {
      p: `${a}${add ? '＋' : '－'}${c} 大約是幾百？`, kind: 'txt', calc: `${est}`,
      opts: choices(`大約 ${est}`, shuf([est + 100, est - 100, est + 200].filter(v => v > 0)).map(v => `大約 ${v}`), 3),
    };
  },
];

// 四、平面圖形與立體形體
const SHAPE_NAME = { 3: '三角形', 4: '四邊形', 5: '五邊形', 6: '六邊形' };
const u4 = [
  () => {
    const n = R(3, 6), what = pick(['邊', '角', '頂點']);
    return { p: `這個圖形有幾個${what}？`, pic: polyPic(n), kind: 'num', calc: `${n}`, opts: numChoices(n, [n + 1, n - 1, n + 2], { lo: 2, hi: 9, n: 3 }) };
  },
  () => {
    const ns = shuf([3, 4, 5, 6]).slice(0, 3), n = ns[0];
    return { p: `哪一個是${SHAPE_NAME[n]}？`, kind: 'pic', opts: ns.map(k => polyPic(k, SHAPE_FILL[k % 5], 0.3)) };
  },
  () => {
    const w = R(3, 9), h = R(2, w - 1), ans = 2 * (w + h);
    return { p: `長方形的長是 ${w} 公分、寬是 ${h} 公分。周長是幾公分？`, pic: rectPic(w, h), kind: 'num', calc: `2*(${w}+${h})`, opts: numChoices(ans, [w + h, w * h, 2 * w + h, ans + 2], { lo: 1, hi: 99 }) };
  },
  () => {
    const s = R(2, 9), ans = 4 * s;
    return { p: `正方形的一個邊長是 ${s} 公分。周長是幾公分？`, pic: rectPic(s, s, true), kind: 'num', calc: `4*${s}`, opts: numChoices(ans, [2 * s, s + 4, 3 * s, s * s], { lo: 1, hi: 99 }) };
  },
  () => {
    const a = R(3, 9), b = R(3, 9), c = R(3, 9), ans = a + b + c;
    return { p: '三角形三個邊合起來，周長是幾公分？', pic: trianglePic(a, b, c), kind: 'num', calc: `${a}+${b}+${c}`, opts: numChoices(ans, [a + b, ans + 1, ans - 2, a * 3], { lo: 1, hi: 99 }) };
  },
  () => {
    const cube = Math.random() < 0.5, name = cube ? '正方體' : '長方體';
    const [what, ans, wr] = pick([['面', 6, [4, 8, 12]], ['頂點', 8, [6, 4, 12]], ['邊', 12, [8, 6, 10]]]);
    return { p: `${name}有幾個${what}？`, pic: boxPic(cube), kind: 'num', calc: `${ans}`, opts: choices(ans, wr, 4) };
  },
  () => ({ p: '正方體的每一個面，都是什麼形狀？', pic: boxPic(true), kind: 'txt', opts: choices('正方形', ['長方形', '三角形'], 3) }),
];

// 五、乘法
const u5 = [
  () => {
    const n = R(1, 9);
    return { p: `10×${n}＝？`, big: true, kind: 'num', calc: `10*${n}`, opts: numChoices(10 * n, [10 + n, n * 100, n, 10 * (n + 1)], { lo: 0, hi: 900 }), hint: groupsPic(10, n), say: `10乘${n}等於多少` };
  },
  () => {
    const n = R(2, 9);
    return { p: `1×${n}＝？`, big: true, kind: 'num', calc: `1*${n}`, opts: numChoices(n, [n + 1, 1, 0, 10 + n], { lo: 0, hi: 20 }), hint: groupsPic(1, n), say: `1乘${n}等於多少` };
  },
  () => {
    const n = R(2, 9), thing = pick(['草莓', '餅乾', '積木']);
    return Math.random() < 0.5
      ? { p: `0×${n}＝？`, big: true, kind: 'num', calc: `0*${n}`, opts: numChoices(0, [n, 1, 10], { lo: 0, hi: 20 }), say: `0乘${n}等於多少` }
      : { p: `每個盤子放 0 個${thing}，${n} 個盤子一共有幾個？`, kind: 'num', calc: '0', opts: numChoices(0, [n, 1, n + 1], { lo: 0, hi: 20 }) };
  },
  ({ b }) => {
    if (b < 3) return u5[R(0, 2)]({ b });
    const n = R(2, 9), z = pick([0, 1]);
    return { p: `${n}×${z}＝？`, big: true, kind: 'num', calc: `${n}*${z}`, opts: numChoices(n * z, [n, n + 1, 0, 1], { lo: 0, hi: 20 }), say: `${n}乘${z}等於多少` };
  },
  () => {
    const a = R(2, 9), c = R(2, 9), p = a * c;
    return { p: `${a}×${c}＝${p}，那 ${c}×${a}＝？`, kind: 'num', calc: `${c}*${a}`, opts: numChoices(p, [p + c, p - a, a + c], { lo: 1, hi: 99 }), say: `${a}乘${c}等於${p}，那${c}乘${a}等於多少` };
  },
  () => {
    const a = R(2, 9), c = R(2, 8);
    return { p: `${a}×${c + 1} 比 ${a}×${c} 多多少？`, kind: 'num', calc: `${a}`, opts: numChoices(a, [c, 1, c + 1, a * c], { lo: 1, hi: 99 }), hint: groupsPic(a, c + 1) };
  },
  () => {
    const t = R(11, 19), m = pick([2, 3]), ans = t * m;
    return {
      p: `${t}×${m}＝？`, big: true, kind: 'num', calc: `${t}*${m}`,
      opts: numChoices(ans, [10 * m + (t - 10), t + m, ans - 10, ans + 10], { lo: 1, hi: 99 }),
      hint: `<div class="hintx">${Array(m).fill(t).join('＋')}</div>`, say: `${t}乘${m}等於多少`,
    };
  },
];

// 六、公尺與公分
const UNIT_GUESS = [
  ['教室的門大約高 2 ＿', '公尺'], ['一枝鉛筆大約長 15 ＿', '公分'], ['游泳池大約長 25 ＿', '公尺'],
  ['橡皮擦大約長 4 ＿', '公分'], ['籃球架大約高 3 ＿', '公尺'], ['爸爸大約高 170 ＿', '公分'],
  ['課本大約長 26 ＿', '公分'], ['操場跑一圈大約 200 ＿', '公尺'], ['公車大約長 12 ＿', '公尺'], ['筷子大約長 22 ＿', '公分'],
];
const u6 = [
  () => ({ p: '1 公尺＝？公分', big: true, kind: 'num', calc: '100', opts: choices(100, [10, 1000, 1], 4) }),
  ({ b }) => {
    const m = R(1, 5), c = b === 1 ? R(1, 9) * 10 : pick([R(11, 99), R(1, 9)]), ans = m * 100 + c;
    return { p: `${m} 公尺 ${c} 公分＝？公分`, kind: 'num', calc: `${ans}`, opts: numChoices(ans, [m * 1000 + c, m * 10 + c, m + c, ans + 10], { lo: 1, hi: 9999 }) };
  },
  () => {
    const m = R(1, 5), c = pick([R(1, 9), R(11, 99)]), n = m * 100 + c;
    const f = (a, x) => `${a} 公尺 ${x} 公分`;
    return { p: `${n} 公分＝？`, kind: 'txt', opts: choices(f(m, c), [f(m * 10 + Math.floor(c / 10), c % 10), f(m, c * 10 > 99 ? c + 1 : c * 10), f(m + 1, c)], 3) };
  },
  () => {
    const [p, ans] = pick(UNIT_GUESS);
    return { p, kind: 'txt', opts: choices(ans, [ans === '公尺' ? '公分' : '公尺'], 2), say: p.replace('＿', '什麼') };
  },
  () => {
    if (Math.random() < 0.5) {
      const a = R(2, 9), c = R(1, 9), add = Math.random() < 0.6 || a <= c;
      const ans = add ? a + c : a - c;
      return { p: `${a} 公尺${add ? '＋' : '－'}${c} 公尺＝？公尺`, kind: 'num', calc: `${a}${add ? '+' : '-'}${c}`, opts: numChoices(ans, [add ? a - c : a + c, ans * 100], { lo: 0, hi: 1000 }) };
    }
    const a = R(15, 85), c = R(10, 99 - a), add = Math.random() < 0.6;
    const [x, y] = add ? [a, c] : [a + c, c];
    const ans = add ? x + y : x - y;
    return { p: `${x} 公分${add ? '＋' : '－'}${y} 公分＝？公分`, kind: 'num', calc: `${x}${add ? '+' : '-'}${y}`, opts: numChoices(ans, [add ? x - y : x + y, ans + 10, ans - 10], { lo: 0, hi: 999 }) };
  },
  () => {
    const [x, y, z] = shuf(['紅繩', '藍繩', '黃繩', '綠繩']), most = Math.random() < 0.5;
    return { p: `${x}比${y}長，${y}比${z}長。哪一條最${most ? '長' : '短'}？`, kind: 'txt', opts: choices(most ? x : z, shuf([y, most ? z : x]), 3) };
  },
  () => {
    const m = R(1, 3), c = R(1, 9) * 10, a = `${m} 公尺 ${c} 公分`, n = m * 100 + c + pick([-15, -8, 0, 8, 15]), bb = `${n} 公分`;
    const ans = m * 100 + c > n ? a : m * 100 + c < n ? bb : '一樣長';
    return { p: `${a} 和 ${bb}，哪一個比較長？`, kind: 'txt', opts: choices(ans, [a, bb, '一樣長'], 3) };
  },
];

// 七、乘與加減兩步驟
const u7 = [
  () => {
    const e = R(3, 9), g = R(2, 6), x = R(1, e - 1), ans = e * g + x;
    const [box, thing, unit] = pick([['盒', '顆蛋', '顆'], ['包', '片餅乾', '片'], ['袋', '塊積木', '塊']]);
    return {
      p: `每${box}有 ${e} ${thing}，${g} ${box}又多 ${x} ${unit}，一共有幾${unit}？`, pic: groupsPic(e, g, { extra: x }), kind: 'num', calc: `${e}*${g}+${x}`,
      opts: numChoices(ans, [e * g, e + g + x, e * (g + x), ans + e], { lo: 1, hi: 99 }),
    };
  },
  () => {
    const e = R(3, 9), g = R(2, 6), x = R(1, e * g - 1), ans = e * g - x;
    const [box, thing, unit, verb] = pick([['盒', '枝蠟筆', '枝', '用掉'], ['包', '片餅乾', '片', '吃掉'], ['袋', '塊積木', '塊', '借給朋友']]);
    return {
      p: `每${box}有 ${e} ${thing}，買了 ${g} ${box}，${verb} ${x} ${unit}，還剩幾${unit}？`, kind: 'num', calc: `${e}*${g}-${x}`,
      opts: numChoices(ans, [e * g, e * g + x, e * (g - 1), ans - e], { lo: 0, hi: 99 }), hint: groupsPic(e, g),
    };
  },
  () => {
    const a = R(1, 6), c = R(1, 9 - a), g = R(2, 6), ans = (a + c) * g;
    return {
      p: `每個袋子裝 ${a} 顆紅球和 ${c} 顆藍球，${g} 個袋子一共有幾顆球？`, kind: 'num', calc: `(${a}+${c})*${g}`,
      opts: numChoices(ans, [a + c * g, a * g + c, a + c + g, ans + g], { lo: 1, hi: 99 }), hint: groupsPic(a + c, g),
    };
  },
  () => {
    const a = R(4, 9), c = R(1, a - 2), g = R(2, 6), ans = (a - c) * g;
    return {
      p: `每串有 ${a} 顆葡萄，每串吃掉 ${c} 顆，${g} 串還剩幾顆？`, kind: 'num', calc: `(${a}-${c})*${g}`,
      opts: numChoices(ans, [a * g - c, a * g, (a - c) + g, ans + g], { lo: 0, hi: 99 }), hint: groupsPic(a, g, { gone: c }),
    };
  },
];

// 八、年、月、日
const u8 = [
  () => pick([
    { p: '1 年有幾個月？', kind: 'num', calc: '12', opts: choices(12, [10, 7, 30]) },
    { p: '1 星期有幾天？', kind: 'num', calc: '7', opts: choices(7, [5, 10, 12]) },
    { p: '2 月最多有幾天？', kind: 'num', calc: '29', opts: choices(29, [28, 30, 31]) },
  ]),
  () => {
    const m = pick([...BIG_MONTHS, ...SMALL_MONTHS]);
    return { p: `${m} 月有幾天？`, kind: 'num', calc: `${MONTH_DAYS[m]}`, opts: choices(MONTH_DAYS[m], [MONTH_DAYS[m] === 31 ? 30 : 31, 28, 29], 3) };
  },
  () => {
    const big = Math.random() < 0.5;
    const ans = pick(big ? BIG_MONTHS : SMALL_MONTHS);
    return { p: `哪一個月有 ${big ? 31 : 30} 天？`, kind: 'txt', opts: choices(`${ans} 月`, shuf([...(big ? SMALL_MONTHS : BIG_MONTHS).slice(0, 2), 2]).map(m => `${m} 月`), 3) };
  },
  () => {
    const m = pick([...BIG_MONTHS, ...SMALL_MONTHS]), start = R(0, 6), d = R(1, MONTH_DAYS[m]);
    const w = (start + d - 1) % 7;
    return {
      p: `看月曆：${m} 月 ${d} 日是星期幾？`, pic: calendarPic(m, start), kind: 'txt',
      opts: choices(`星期${WEEK[w]}`, [1, 6, 2].map(k => `星期${WEEK[(w + k) % 7]}`), 4),
    };
  },
  ({ b }) => {
    const m = pick([...BIG_MONTHS, ...SMALL_MONTHS]), w = R(0, 6), k = b === 1 ? 7 : pick([7, 14, 1, 2, 3]), d = R(1, MONTH_DAYS[m] - k);
    const ans = (w + k) % 7;
    return {
      p: `${m} 月 ${d} 日是星期${WEEK[w]}，${m} 月 ${d + k} 日是星期幾？`, kind: 'txt',
      opts: choices(`星期${WEEK[ans]}`, [ans + 1, ans + 6, w + 1, w].map(x => `星期${WEEK[x % 7]}`), 4),
    };
  },
  ({ b }) => {
    const m = pick([1, 3, 4, 5, 6, 7, 8, 9, 10, 11]), k = R(2, 9);
    const cross = b === 3 && Math.random() < 0.5;
    const d = cross ? MONTH_DAYS[m] - R(0, k - 1) : R(1, MONTH_DAYS[m] - k);
    let am = m, ad = d + k;
    if (ad > MONTH_DAYS[m]) { ad -= MONTH_DAYS[m]; am = m + 1; }
    const f = (mm, dd) => `${mm} 月 ${dd} 日`;
    return {
      p: `今天是 ${m} 月 ${d} 日，再過 ${k} 天是幾月幾日？`, kind: 'txt',
      opts: choices(f(am, ad), [am === m ? f(m, ad + 1) : f(m, d + k), am === m ? f(m, ad - 1) : f(am, ad + 1), f(m + 1, ad > 28 ? 1 : ad), f(am, ad + 2)], 3),
    };
  },
];

// 九、分裝與平分
const u9 = [
  () => {
    const e = R(2, 9), g = R(2, 9), t = e * g;
    const [thing, bag] = pick([['顆糖', '袋'], ['塊積木', '盒'], ['枝鉛筆', '束']]);
    return {
      p: `有 ${t} ${thing}，每 ${e} ${thing.slice(0, 1)}裝一${bag}，可以裝成幾${bag}？`, pic: pilePic(t), kind: 'num', calc: `${t}/${e}`,
      opts: numChoices(g, [e, g + 1, g - 1, t - e], { lo: 1, hi: 90 }), hint: groupsPic(e, g),
    };
  },
  () => {
    const e = R(2, 9), g = R(2, 9), t = e * g;
    const thing = pick(['片餅乾', '張貼紙', '顆彈珠']);
    return {
      p: `${t} ${thing}平分給 ${g} 個人，每人分到幾${thing.slice(0, 1)}？`, pic: pilePic(t, '#74c0fc'), kind: 'num', calc: `${t}/${g}`,
      opts: numChoices(e, [g, e + 1, e - 1, t - g], { lo: 1, hi: 90 }), hint: groupsPic(e, g, { color: '#74c0fc' }),
    };
  },
];

// 十、認識分數
const FN = { 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 8: '八' };
const frac = n => `{1/${n}}`;
const u10 = [
  ({ b }) => {
    const n = pick(b === 1 ? [2, 4] : [2, 3, 4, 5, 6, 8]), kind = pick(['circle', 'rect']);
    return { p: '塗色的部分是幾分之一？', pic: fracPic(n, kind), kind: 'frac', opts: choices(frac(n), shuf([2, 3, 4, 6, 8].filter(k => k !== n)).map(frac), 3), say: '塗色的部分是幾分之一' };
  },
  () => {
    const n = pick([2, 3, 4, 6, 8]);
    return { p: `${frac(n)} 怎麼唸？`, kind: 'txt', opts: choices(`${FN[n]}分之一`, [`一分之${FN[n]}`, `${FN[n]}分之${FN[n]}`], 3), say: '這個分數怎麼唸' };
  },
  () => {
    const n = pick([2, 3, 4, 6, 8]), thing = pick(['披薩', '蛋糕', '西瓜']);
    return { p: `一個${thing}平分成 ${n} 片，1 片是幾分之一個${thing}？`, kind: 'frac', opts: choices(frac(n), shuf([2, 3, 4, 6, 8].filter(k => k !== n)).map(frac), 3) };
  },
  () => {
    const [a, c] = shuf([2, 3, 4, 6, 8]), big = Math.min(a, c);
    return {
      p: `${frac(a)} 和 ${frac(c)}，哪一個比較大？`, pic: `<div class="pics">${fracPic(a, 'rect', { size: 70 })}${fracPic(c, 'rect', { size: 70 })}</div>`,
      kind: 'frac', opts: choices(frac(big), [frac(Math.max(a, c)), '一樣大'], 3), say: `${FN[a]}分之一和${FN[c]}分之一，哪一個比較大`,
    };
  },
  () => {
    const n = pick([2, 3, 4]);
    const bad1 = n === 2 ? [0.3] : n === 3 ? [0.2, 0.6] : [0.15, 0.4, 0.7];
    const bad2 = n === 2 ? [0.65] : n === 3 ? [0.45, 0.7] : [0.3, 0.5, 0.85];
    return {
      p: `哪一個是「平分」成 ${n} 份？`, kind: 'pic',
      opts: [fracPic(n, 'rect', { size: 64 }), fracPic(n, 'rect', { size: 64, cuts: bad1 }), fracPic(n, 'rect', { size: 64, cuts: bad2 })],
    };
  },
  () => {
    const n = pick([2, 3, 4, 6]);
    return { p: `幾個 ${frac(n)} 合起來是 1 個？`, kind: 'num', calc: `${n}`, opts: numChoices(n, [1, n + 1, n - 1, 2 * n], { lo: 1, hi: 16, n: 3 }), say: `幾個${FN[n]}分之一合起來是1個` };
  },
];

export const UNITS_2B = [
  { id: 'u1', zone: '二下', no: 1, name: '1000 以內的數', foe: '千塊巨像', color: '#2f9e44', head: 'box', mark: '千', gen: u1 },
  { id: 'u2', zone: '二下', no: 2, name: '重量', foe: '蹺蹺板巨人', color: '#1c7ed6', head: 'dome', mark: '秤', gen: u2 },
  { id: 'u3', zone: '二下', no: 3, name: '加加減減', foe: '進退位飛碟', color: '#e8590c', head: 'antenna', mark: '±', gen: u3 },
  { id: 'u4', zone: '二下', no: 4, name: '平面圖形與立體形體', foe: '方塊魔方人', color: '#ae3ec9', head: 'box', mark: '◆', gen: u4 },
  { id: 'u5', zone: '二下', no: 5, name: '乘法（10、1、0）', foe: '十倍拳王', color: '#e03131', head: 'horns', mark: '×', gen: u5 },
  { id: 'u6', zone: '二下', no: 6, name: '公尺與公分', foe: '捲尺長蛇', color: '#0ca678', head: 'dome', mark: '尺', gen: u6 },
  { id: 'u7', zone: '二下', no: 7, name: '乘與加減兩步驟', foe: '雙步機甲', color: '#5c7cfa', head: 'antenna', mark: '2步', gen: u7 },
  { id: 'u8', zone: '二下', no: 8, name: '年、月、日', foe: '日曆鐘怪', color: '#f08c00', head: 'box', mark: '日', gen: u8 },
  { id: 'u9', zone: '二下', no: 9, name: '分裝與平分', foe: '分糖章魚', color: '#d6336c', head: 'dome', mark: '分', gen: u9 },
  { id: 'u10', zone: '二下', no: 10, name: '認識分數', foe: '披薩切片怪', color: '#f59f00', head: 'horns', mark: '½', gen: u10 },
];
