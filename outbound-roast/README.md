# Outbound Roast

A tiny, free tool: paste a cold email or LinkedIn message, get it scored
against the outreach principles PumpGTM already argues for in public - a
real signal, a named person, no mass-blast phrasing - and get a rewrite
in that shape. One click downloads a shareable score card.

## Running it

Open `index.html` directly in a browser. No server, no build step, no
dependencies. Every script is a plain `<script>` tag, so it works from
the file system as-is.

To put it on a route (for example `pumpgtm.com/roast`), drop the whole
folder into the static assets of the site and point that route at
`index.html`.

To embed it somewhere else as a widget:

```html
<iframe src="/roast/index.html" style="width:100%;height:720px;border:0"></iframe>
```

## How the scoring works

`js/roast-engine.js` exposes one pure function:

```js
window.PumpGTMRoast.score(text)
// -> { score: 0-100, verdict: string, flags: [...], rewrite: string }
```

It is rule-based, not a model call: no network request, nothing about
the pasted message leaves the browser. That also means it is free to
run at any volume and instant to respond.

The rubric itself lives in `js/signals-data.js` as plain data (phrase
lists for generic openers, spam clichés, buzzwords, and signal words).
Edit that file to tune what counts as a hit; `roast-engine.js` never
needs to change for that.

## Wiring it into the product later

Because the scoring is one pure function on `window`, it can be called
from anywhere else in the product without touching this UI at all - for
example, scoring a draft message before it sends, or showing a live
score while someone edits a sequence step:

```js
const result = window.PumpGTMRoast.score(draftMessage);
if (result.score < 60) {
  // surface result.flags inline before the send button is enabled
}
```

## Files

- `index.html` - page structure
- `css/styles.css` - the dark theme, matched to pumpgtm.com
- `js/signals-data.js` - the rubric data
- `js/roast-engine.js` - the scoring function
- `js/card-generator.js` - renders the shareable PNG
- `js/main.js` - connects the DOM to the two modules above
