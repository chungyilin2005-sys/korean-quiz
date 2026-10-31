// 題庫與出題檢查：node tools/check.mjs
// 從 index.html 取出「資料」與「出題」兩段程式，每個項目各出題 50 次，
// 檢查：每題剛好一個正解、選項不重複、選項數 3–4 個、敬語標記 {…} 成對、
// 敬語詞例句剛好一個 {…}、陷阱選項不等於正解。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = html.match(/<script>([\s\S]*)<\/script>/)[1];
const M = ['/* ========= 發音', '/* ========= 出題 ========= */', '/* ========= 測驗介面'];
for (const m of M) if (!js.includes(m)) { console.error('找不到區段標記：' + m); process.exit(1); }
const data = js.split(M[0])[0].replace(/const \$ = .*\n/, '');
const gen = js.split(M[1])[1].split(M[2])[0];

const errors = [];
const run = new Function('errors', data + gen + `
  const braces = s => (s.match(/\\{/g)||[]).length === (s.match(/\\}/g)||[]).length;
  for (const c of LADDER) for (const l of ['f','p','b','w']) if (c[l] && !braces(c[l])) errors.push('標記不成對 ' + c.id + ' ' + c[l]);
  for (const v of VOCAB) {
    if ((v.ex.match(/\\{/g)||[]).length !== 1) errors.push('敬語詞例句須剛好一個 {…}：' + v.id + ' ' + v.ex);
    if (v.ex.match(/\\{([^}]*)\\}/)?.[1] === v.trap) errors.push('陷阱等於正解：' + v.id);
  }
  let n = 0;
  for (const m of Object.keys(MODULE_KEYS)) for (let r = 0; r < 50; r++) for (const k of MODULE_KEYS[m]()) {
    const q = makeQuestion(k); n++;
    if (!q) { errors.push('無法出題：' + k); continue; }
    const labels = q.choices.map(c => c.ko || c.text);
    if (q.choices.filter(c => c.ok).length !== 1) errors.push('正解數不為 1：' + k + ' ' + labels.join('／'));
    if (new Set(labels).size !== labels.length) errors.push('選項重複：' + k + ' ' + labels.join('／'));
    if (labels.length < 3 || labels.length > 4) errors.push('選項數異常：' + k);
  }
  return n;
`);
const n = run(errors);
const uniq = [...new Set(errors)];
if (uniq.length) { console.error(uniq.join('\n')); console.error(`\n共 ${uniq.length} 個問題`); process.exit(1); }
console.log(`通過：共產生 ${n} 題，未發現問題。`);
