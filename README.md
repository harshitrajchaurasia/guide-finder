# Guide finder

Describe a problem in your own words and get the help guide that solves it, pulled up like a card from a drawer. It searches by meaning, so "I typed my password into a fake page" finds "Report a suspicious email". When there is no guide, it says so instead of guessing.

**[Try it in your browser](https://guide-finder.saakura.dev/)**. The language model runs on your device and nothing you type is sent anywhere.

![A problem and the guide it found](docs/preview.png)

## How it works

```mermaid
flowchart LR
  G[(28 guides<br/>title, signs, steps)] --> M1[all-MiniLM-L6-v2<br/>in a Web Worker]
  M1 --> V[(384 numbers<br/>per piece of text)]
  Q([Your sentence]) --> M2[the same model]
  M2 --> S{closest piece,<br/>plus a little for<br/>shared rare words}
  V --> S
  S -- above the cut-off --> Card[The guide card,<br/>with why it matched]
  S -- below --> Blank[Blank card:<br/>no guide for this yet]
```

1. Each guide is cut into its title, a few "signs" (how people describe the problem) and its steps.
2. A small language model, all-MiniLM-L6-v2 (21.9 MB), turns every piece into 384 numbers that stand for its meaning.
3. Your sentence gets the same treatment. The closest piece decides, and shared rare words add a little.
4. Below a cut-off it answers "no guide" instead of guessing.

Starting the model takes a few seconds, so it runs in a worker (`docs/worker.js`) and the page never freezes. The loading card shows each real step as it happens, and you can type your question while it works. After the first visit the model comes from the browser's cache.

I also tried a second model that reads the sentence and the guide together. On these short, everyday sentences it did worse than step 3 alone, so it is not here.

| You type | It finds | Why it is a good test |
|---|---|---|
| I typed my password into a fake page | Report a suspicious email | A title search would give "Reset a forgotten password": right word, wrong guide |
| laptop wants a 48 digit number | Laptop asks for a disk recovery key at startup (for IT) | Nobody types "disk recovery key" |
| nothing comes out when I print | Printer shows offline or jobs stay in the queue | |
| the coffee machine is broken | No guide for this yet | It does not invent one |

## Does it work?

I wrote 24 problems in everyday language that were not used to choose the cut-off: 18 with a guide and 6 without.

| | |
|---|---|
| The right guide comes first | 17 of 18 |
| The right guide is in the first three | 18 of 18 |
| It says "no guide" when there is none | 6 of 6 |

The one it got wrong: "where can i download the pdf editor" went to "Install software that is not in the portal" first, with "Install approved software" right behind it.

It is a small set that I wrote myself, so measure it again on your own guides and questions: `npm install`, then `npm test`.

## Why not keyword search, or a chatbot?

- **Keyword search** matches words, and people rarely use the guide's words.
- **A chatbot** writes steps that sound right whether or not your IT team wrote them. This only shows guides that exist, and says so when none fits.
- **Privacy**: "I clicked a bad link" is not something to send to a website. Here the model runs on the device.

## Use your own guides

The page has a card builder: fill in a title, who does it, how people say it and the steps, and copy the card. Add it to `docs/guides.json` (or edit `make_guides.py` and run it). Each guide needs a `title`, `who` (`you` or `it`), `signs` and `steps`. Then:

```
python -m http.server -d docs
```

Two or three good signs per guide help more than anything else.

## What is inside

```
docs/index.html       the page: the drawer, the cards, the story below it and the card builder
docs/worker.js        loads Transformers.js and the model off the main thread, reports every step
docs/finder.js        meaning search + rare-word bonus + the cut-off; the same code runs in the tests
docs/guides.json      28 guides for a made-up office (17 you can do yourself, 11 for IT)
docs/models/          all-MiniLM-L6-v2, ONNX, quantized, unchanged
make_guides.py        writes guides.json
tests/                evaluate.mjs with tune.json (to choose the cut-off) and test.json (the 24 above)
```

## Limits

- Short guides work best. A long manual would need cutting into pieces first.
- English only: the model was trained on English.
- The first visit downloads 21.9 MB, which takes a moment on a slow connection.

## Costs

Nothing to run: a static page, no server, no API. The model runs on the visitor's own device.

## Credits

The 28 guides belong to a made-up office. My code is MIT licensed. The model in `docs/models` is [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) in the [ONNX version by Xenova](https://huggingface.co/Xenova/all-MiniLM-L6-v2), unchanged, under the Apache 2.0 license. It runs with [Transformers.js](https://github.com/huggingface/transformers.js).
