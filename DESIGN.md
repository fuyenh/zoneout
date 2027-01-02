# ZoneOut design

The design guide shows every value, icon, part and screen: `/design` on a preview, or `npm start` and then `/design/`. This page is only what the guide and the tests cannot tell you.

## What matters

- The world is the picture. Nothing stays in front of it that is not in use, and a tap outside closes what is open.
- No clutter: no titles, no Done, no Back, no explanations in a menu. If a control needs a sentence, change the control.
- Phones first: 390 px wide, one hand, also held sideways. The player is at most 148 px tall.
- Off is told by a slash or a dark knob, never by a fainter icon.

## How it behaves

- Menus and panels open over the player or over their own button, never above it. What is behind goes dark.
- While a knob turns on a phone, the panel hides and one large knob shows above the finger. With a mouse it turns in place.
- Everything is a knob, except Density and Wildness (sliders, always in reach) and things that happen once (menu rows).
- A message answers what you did. News, top left, is what the world does by itself. Never in one place, and no message in full screen.
- Sound starts from a tap only. The view never jumps.

## iPhone edges

- Nothing to tap lies under the clock, the camera or the home bar: use `--inset-…` for anything near an edge.
- Pin nothing full width over the bars, and give nothing near an edge a background of its own. Only a real iPhone shows the result.

## Something new

1. Look in the guide. Use a part that is there.
2. If none fits, make the smallest change to one that is there.
3. If that fails, add the new part to the guide first, show it, and wait for a yes. Then use it in the app.

## Where things are

- Values: `:root`, the first styles in `site/index.html`. Named by kind, purpose, variant: `color-text-secondary`, `space-md`. Then run `node tools/pages.mjs`, so the web pages have them too.
- Icons: `site/icons.js`, on a 24 by 24 grid, one meaning each. Knobs: `site/knob.js`.
- Guide: `site/design/`. Its words are in `guide.js`; `screen.js` repeats where `place()` and `modes()` in `app.js` put things, so change both. It is private: previews ask for a login, and zoneout.world never has it.
- Tests: `npm run check` stops values typed by hand, text under 14 px, icons drawn elsewhere, leftovers, and anything the guide has no words for. The few exceptions are at the top of `tests/design.mjs`, each with its reason.
- Not part of the system: the 3D worlds, the colors of objects, and the painting of the start screen.
