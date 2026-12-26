// Finds the guide that solves a problem, or says there is none. Everything runs where this file runs, nothing is sent away.
// Each guide is cut into its title, its "signs" (how people describe the problem) and its steps. A small language model turns
// every piece into numbers that stand for its meaning. The best matching piece decides, and shared rare words add a little.
const MODEL = 'all-MiniLM-L6-v2';  // in docs/models
export const CUTOFF = 0.45;  // below this, "no guide" is the honest answer. Chosen on tests/tune.json only

const STOP = new Set('a an and are as at be but by can cant do does dont for from get has have how i if in is it its me my need no not of on or our so that the then there this to up want was we what when where will with you your'.split(' '));
const words = t => new Set((t.toLowerCase().replaceAll("'", '').match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w)).map(w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w));

export async function makeFinder(guides, lib, modelPath, progress, step = () => {}) {
  Object.assign(lib.env, { localModelPath: modelPath, allowLocalModels: true, allowRemoteModels: false });
  const model = await lib.pipeline('feature-extraction', MODEL, { dtype: 'q8', progress_callback: progress });
  const embed = async t => (await model(t, { pooling: 'mean', normalize: true })).tolist();
  const pieces = guides.flatMap((g, i) => [[i, 'title', g.title], ...g.signs.map(s => [i, 'sign', s]), [i, 'steps', g.steps.join(' ')]]);
  step('started');
  const vectors = [];  // one guide at a time, so whoever waits can see it happen
  for (let i = 0; i < guides.length; i++) {
    const own = pieces.filter(p => p[0] === i).map(p => p[2]);
    for (const text of own) vectors.push(...await embed([text]));  // alone, like the question later: in a batch the others change its numbers a little
    step('read', { i, pieces: own.length });
  }
  const vocabulary = guides.map(g => words([g.title, ...g.signs, ...g.steps].join(' '))), seen = {};
  vocabulary.forEach(v => v.forEach(w => seen[w] = (seen[w] || 0) + 1));
  const rare = w => Math.log(1 + guides.length / (seen[w] || .5));

  return async function find(problem) {
    const started = performance.now(), [q] = await embed([problem]), asked = [...words(problem)];
    const total = asked.reduce((s, w) => s + rare(w), 0) || 1;
    const results = guides.map((g, i) => {
      const shared = asked.filter(w => vocabulary[i].has(w));
      return { ...g, i, meaning: -1, matched: '', shared, words: shared.reduce((s, w) => s + rare(w), 0) / total };
    });
    pieces.forEach(([i, kind, text], k) => {
      const m = vectors[k].reduce((s, x, j) => s + x * q[j], 0);
      if (m > results[i].meaning) Object.assign(results[i], { meaning: m, matched: kind === 'steps' ? '' : text });
    });
    results.forEach(r => r.score = r.meaning + 0.15 * r.words);
    results.sort((a, b) => b.score - a.score);
    return { found: results[0].score >= CUTOFF, results, ms: performance.now() - started };
  };
}
