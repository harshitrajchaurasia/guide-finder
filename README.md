# Guide finder

Describe a problem in your own words and get the guide that solves it. It searches by meaning, so "nothing comes out when I print" finds "Printer shows offline", and it says so when there is no guide.

**[Try it in your browser](https://harshitrajchaurasia.github.io/guide-finder/)**. The language model runs on your device and nothing you type is sent anywhere.

![A problem and the guide it found](docs/preview.png)

## How it works

1. Each guide is cut into its title, a few "signs" (how people describe the problem) and its steps.
2. A small language model, all-MiniLM-L6-v2, turns every piece into numbers that stand for its meaning.
3. Your sentence gets the same treatment. The closest piece decides, and shared rare words add a little.
4. Below a cut-off it answers "no guide" instead of guessing.

Starting the model takes a few seconds, so it runs in a worker (`docs/worker.js`) and the page never freezes. The loading card shows each real step as it happens, and you can type your question while it works.

I also tried a second model that reads the sentence and the guide together. On these short, everyday sentences it did worse than step 3 alone, so it is not here.

## Does it work?

I wrote 24 problems in everyday language that were not used to choose the cut-off: 18 with a guide and 6 without.

| | |
|---|---|
| The right guide comes first | 17 of 18 |
| The right guide is in the first three | 18 of 18 |
| It says "no guide" when there is none | 6 of 6 |

It is a small set that I wrote myself, so measure it again on your own guides and questions: `npm install`, then `npm test`.

## Use your own guides

Change `docs/guides.json`, or edit `make_guides.py` and run it. Each guide needs a `title`, `who` (`you` or `it`), `signs` and `steps`. Then:

```
python -m http.server -d docs
```

Two or three good signs per guide help more than anything else.

## Credits

The 28 guides belong to a made-up office. My code is MIT licensed. The model in `docs/models` is [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) in the [ONNX version by Xenova](https://huggingface.co/Xenova/all-MiniLM-L6-v2), unchanged, under the Apache 2.0 license. It runs with [Transformers.js](https://github.com/huggingface/transformers.js).
