// node tests/evaluate.mjs tune   (for choosing the cut-off)      node tests/evaluate.mjs test   (for the result)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as lib from '@huggingface/transformers';
import { makeFinder } from '../docs/finder.js';
const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const set = process.argv[2] || 'test', cases = read(set + '.json'), find = await makeFinder(read('../docs/guides.json'), lib, fileURLToPath(new URL('../docs/models/', import.meta.url)));
let first = 0, top3 = 0, none = 0, shown = 0; const has = cases.filter(c => c.want).length;
for (const c of cases) {
  const r = await find(c.problem), place = r.results.findIndex(x => x.title === c.want);
  if (c.want) { first += place === 0; top3 += place >= 0 && place < 3; shown += r.found && place === 0; } else none += !r.found;
  if (process.argv[3] || (c.want ? !(r.found && place === 0) : r.found)) console.log(r.results[0].score.toFixed(2), c.want ? (place === 0 ? 'right ' : 'WRONG ') : 'nothing', c.problem, '|', r.results[0].title);
}
console.log(`${set}: right guide first ${first}/${has}, in top 3 ${top3}/${has}, first and above the cut-off ${shown}/${has}, "no guide" when there is none ${none}/${cases.length - has}`);
