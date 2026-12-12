// 英雄零件、獎勵分配、商店、徽章。

export const PARTS = {
  helmet: { name: '頭盔', list: { mask: '英雄面罩', visor: '護目鏡', horns: '尖角頭盔', space: '太空頭盔', knight: '騎士頭盔', crown: '王冠', flame: '火焰頭髮', ears: '貓耳面罩', robo: '機器人頭', ninja: '忍者頭巾' } },
  suit: { name: '戰衣', list: { plain: '基本戰衣', bolt: '閃電戰衣', stripes: '條紋戰衣', armor: '盔甲戰衣', stars: '星星戰衣', grid: '格子戰衣', split: '雙色戰衣', gold: '黃金鑲邊' } },
  emblem: { name: '胸章', list: { star: '星星', bolt: '閃電', shield: '盾牌', brick: '積木', rocket: '火箭', heart: '愛心', moon: '月亮', sun: '太陽', diamond: '鑽石', paw: '腳印', note: '音符', nine: '九九', house: '乘法村' } },
  cape: { name: '背後', list: { none: '不戴', short: '短披風', long: '長披風', jet: '噴射背包', wings: '機械翅膀', scarf: '長圍巾' } },
  gadget: { name: '裝備', list: { none: '空手', gauntlet: '大拳套', shield: '圓盾', hammer: '大鐵槌', rope: '鉤爪發射器', sword: '能量劍', magnet: '大磁鐵', blaster: '積木炮' } },
  aura: { name: '能量', list: { none: '沒有', glow: '光環', sparkle: '星光', fire: '火焰', lightning: '雷電', rainbow: '彩虹' } },
  paint: { name: '特別顏色', list: { gold: '黃金', silver: '銀色', neon: '螢光綠', ruby: '紅寶石', sapphire: '藍寶石', obsidian: '黑曜石', pearl: '珍珠白', lava: '熔岩橘' } },
};
export const DEFAULTS = { helmet: 'mask', suit: 'plain', emblem: 'star', cape: 'none', gadget: 'none', aura: 'none' };

export const BASE_COLORS = ['#e03131', '#1c7ed6', '#2f9e44', '#f59f00', '#7048e8', '#f06595', '#15aabf', '#495057', '#fd7e14', '#ffffff'];
export const PAINT = { gold: '#f5c542', silver: '#c0c7cf', neon: '#7cfc00', ruby: '#c2185b', sapphire: '#1a3fa8', obsidian: '#1e1e28', pearl: '#f3efe6', lava: '#ff5722' };

// 乘法村的禮物，只有舊存檔轉過來的才拿得到。
const GIFT_ONLY = [['emblem', 'house']];

// 每一場第一次打贏給一個零件。輪流從各類拿，讓前面幾場就換得到不同部位。
const ORDER = ['helmet', 'cape', 'gadget', 'suit', 'emblem', 'aura', 'paint'];
function rewardPool() {
  const lists = Object.fromEntries(ORDER.map(t => [t, Object.keys(PARTS[t].list).filter(k =>
    k !== DEFAULTS[t] && !GIFT_ONLY.some(([gt, gk]) => gt === t && gk === k))]));
  const out = [];
  for (let i = 0; out.length < 100; i++) {
    let added = false;
    for (const t of ORDER) if (lists[t][i]) { out.push([t, lists[t][i]]); added = true; }
    if (!added) break;
  }
  return out;
}
const VILLAINS = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'boss'];
const pool = rewardPool();
// 十一個對手各三場 = 33 個獎勵；剩下的放商店，用積木買。
const rewards = pool.slice(0, VILLAINS.length * 3);
export const SHOP = pool.slice(VILLAINS.length * 3).map(([t, k], i) => [t, k, 60 + i * 10]);
export const REWARD = Object.fromEntries(VILLAINS.map((id, v) => [id, [0, 1, 2].map(b => rewards[v * 3 + b])]));

export const MEDALS = [
  { id: 'w1', icon: '勝', name: '第一場勝利', test: s => s.st.battles >= 1 },
  { id: 'p1', icon: '滿', name: '完美勝利', test: s => s.st.perfect >= 1 },
  { id: 'c10', icon: '連', name: '連續答對 10 題', test: s => s.st.best >= 10 },
  { id: 'ok100', icon: '百', name: '答對 100 題', test: s => s.st.ok >= 100 },
  { id: 'facts', icon: '九', name: '九九 72 句全部熟了', test: s => Object.values(s.facts).filter(f => f.last === 'ok').length >= 72 },
  { id: 'parts10', icon: '件', name: '收集 10 個零件', test: s => Object.values(s.owned).flat().length >= 10 + 6 },
  { id: 'tt', icon: '乘', name: '打敗兩個乘法機器人', test: s => ['u7', 'u9'].every(id => (s.wins[id] || [])[2]) },
  { id: 'boss', icon: '王', name: '打敗黑磚魔王', test: s => (s.wins.boss || [])[2] },
];
