# Working on ZoneOut

Everything that ships is in `site/`. There is no build step and no framework: plain ES modules, with Three.js 0.170 from a CDN.

- Never push to `main`. Make a branch, open a pull request, and give the person the Vercel preview link to try on their phone. They decide when to merge.
- This repository is public. Commit as Fuyen Hsiao <10249927+fuyenh@users.noreply.github.com>, never with a personal email address, and never commit keys or private notes.
- Run `npm run check` before every push. GitHub runs `npm run smoke` as well, which plays the app in a browser. If you change a button or menu it uses, update `tests/smoke.mjs` in the same pull request.
- The first screen must stay fast. It is painted by `paintWood()` in `index.html` and moves by CSS and ready-made animations only, so that it stays smooth while the 3D world loads. Add no images to it.
- Saved lands live in each visitor's browser, under the keys that start with `growing-world-1`. Never rename the keys. New fields need a default, so that old saves still open.
- Phones are the main target. Menus are compact, two columns, dark green glass, at least 14 px text. Test at 390 wide.
- On iPhones, sound may only start from a tap, and is taken away in the background. `CTX()`, `wake()` and `resound()` in `app.js` handle that; keep new audio code going through them.
- The app also runs as a Claude artifact. Anything that needs `window.claude` must have a fallback.
- Say what you could not test. A simulated phone screen is not a phone, and you cannot hear the sound.
- Tilt (`tilt.js`) must never move the view suddenly. `tests/tilt.mjs` checks that; keep it passing. iPhones ask for motion access, and only from a tap.
- The player (`#nav`) has three rows, 12 px apart: world and scene with Loop, Sequence and Reset; then play, mute, Density and Wildness; then the four menus. Loop and Sequence take turns; a second tap on Sequence switches between Shuffle (the start) and in order. Scenes always arrive as they were drawn. Loop is switched on by Reset and by opening a saved land, so that nothing someone made is replaced. Wildness (`SQ.w`) never decides where to go. It brings things in one at a time (`WILD`): the camera, then weather, then odd objects and visitors, then effects, then art styles. Turning it down removes at once whatever belongs to a higher level, odd objects (`e.odd`) included. All of them are lent (`lendTo`) and give themselves back, keep off what the visitor switched on, and the camera must always ease (`J.soft`). Visitors can reorder the worlds and scenes; always read the order from `worlds()` and `scenesOf()`, and keep scene numbers as they are.
- Sounds, Weather, Effects and Art style open over the player (`OVER`), never above it. Every option is one knob (`KN`, `KNOBS`): drag up or down for the amount, tap for off and on, and off at the very bottom. A new effect or weather needs a row in `KN` with a name that fits 68 px. While a knob turns, everything else hides. Tapping an object in the world opens its voice in full.
- Messages (`toast`) stay small and see-through, and never show in full screen.
- Every scene has a row in `places.js`, in the order of its menu, and a number in `TRIM` that keeps all scenes equally loud. A new scene needs both. Keep the echo (the 8th number) under .6.
- Creatures step aside for the camera (`aside()` in `world.js`). A new creature needs its half width in `HALF`.
- iPhone Safari never draws a page behind its bars. `edges()` in `index.html` gives each bar the live color of the picture beside it. Pin nothing full width over `.ed`, and give nothing pinned near an edge its own background color. Only a real iPhone shows the result.
- On the start screen the title is solid. Near particles (`.fx`) bounce off the outer outline of the word, never into the holes or narrow places of its letters, and melt away after three bounces: `build()` in `paintWood()` works out each path once and hands it over as a finished animation, so it stays smooth while the 3D world loads. Do not move them from a timer or a frame loop. Far rain and snow and fog (`.fg`) stay behind the title, and dark copies (`.sh`) cut to the letters are the shadows.
- The start screen has its own sound (`ambience.js`), one entry for each place and each kind of particle in `paintWood()`. A new one there needs one here.
- `site/about.html`, `site/worlds/`, `sitemap.xml` and `robots.txt` are written by `node tools/pages.mjs`. Change the text there, not in the pages. A new or renamed scene needs its line of text there, and a picture (run the Pictures workflow on your branch). Those pages must stay true to what the scenes look and sound like.
- `/?world=forest&scene=2` opens a place. World pages use these links, so renaming a world changes its address.
- Visits are counted with Vercel Web Analytics, only on zoneout.world. The site has no build step, so it uses the script tag, not the npm package.
