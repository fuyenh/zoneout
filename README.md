# ZoneOut

An endless 3D world that plays itself as you fly through it. Live at https://zoneout.world

## Changing it

1. Make a branch and open a pull request.
2. GitHub plays the app in a browser and looks for anything broken. Vercel posts a preview address to open on your phone.
3. Merge. The live site updates by itself.

To go back, open Deployments in Vercel, pick an older one and promote it to production.

## Running it

- `npm start` serves it at http://localhost:8080
- `npm run check` runs the quick checks
- `npm install && npx playwright install chromium && npm run smoke` plays it in a browser

## What is where

| File in `site/` | What it does |
|---|---|
| `index.html` | Layout, styles and the painted start screen |
| `app.js` | Menus, the journey, linking sound to the world |
| `save.js` | What a saved land is made of, and how old ones are opened |
| `chance.js` | All luck, and how fast scenes change: one place that a test can take hold of |
| `world.js` | Three.js scene, ground, camera, creatures, effects |
| `clouds.js` | Soft clouds, drawn with rays through the air |
| `view.js` | Tells what is outside the picture and need not be drawn |
| `tilt.js` | Looking around by moving the phone |
| `growers.js` | Shapes of every object |
| `scenes.js` | Worlds and their scenes |
| `sound.js` | The sound engine |
| `ambience.js` | The sound of the start screen |
| `about.html`, `worlds/` | Pages for search engines and new visitors, written by `tools/pages.mjs` |
| `places.js` | How each scene colors the sound: filter, space and air |

There is no build step: what is in `site/` is what gets served. The same files also run as a Claude artifact, where describing a new object with Claude works too.
