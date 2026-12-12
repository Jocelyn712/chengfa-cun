import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// main.js 碰畫面，不能在 node 裡直接載入；這裡只檢查每個 js 檔 import 的名字，對方真的有 export。
test('每個 import 的名字都有人 export', async () => {
  for (const file of readdirSync(new URL('../js/', import.meta.url))) {
    const src = readFileSync(new URL(`../js/${file}`, import.meta.url), 'utf8');
    for (const [, names, from] of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*'(\.\/[^']+)'/g)) {
      const mod = await import(new URL(`../js/${from.slice(2)}`, import.meta.url));
      for (const n of names.split(',').map(s => s.trim()).filter(Boolean))
        assert.ok(n in mod, `${file} 要的 ${n} 在 ${from} 裡沒有`);
    }
  }
});
