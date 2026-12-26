// The language model lives here, off the page's own thread. Starting it takes seconds, and on the page it would freeze everything.
import { makeFinder } from './finder.js';
const SIZE = 22972370;  // bytes of the .onnx file. The host sends it zipped, so the size it announces is too small
const tell = (step, more) => postMessage({ step, ...more });
let find;
onmessage = async ({ data }) => {
  if (data.ask) return tell('answer', { id: data.id, answer: await find(data.ask) });
  try {
    const lib = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');
    tell('library');
    const kept = await caches.open('transformers-cache').then(c => c.keys()).then(k => k.some(r => r.url.endsWith('.onnx'))).catch(() => false);
    tell('model', { kept });
    find = await makeFinder(data.guides, lib, new URL('models/', location.href).pathname,
      p => { if (p.status === 'progress' && p.file.endsWith('.onnx')) tell('bytes', { loaded: p.loaded, total: SIZE }); }, tell);
    tell('ready');
  } catch (e) { tell('failed', { why: String(e?.message || e) }); }
};
