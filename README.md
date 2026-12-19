# Little World 3D · Cars

[Play in a browser](https://bobuel.github.io/LittleWorld/)

Explore a toy neighborhood with one finger or a mouse. Tap a vehicle to walk over and hear it say hello. Tap again on its door or the bouncing arrow to climb in. Pick a street, use the picture map, or ride the train around the outside of town. The house resets the toys and brings you back.

Try the yellow button to invite passengers aboard, spray water, flash emergency lights, open an ambulance, move boxes or pause the train. The water drop sends any road vehicle to the car wash.

## Running locally

Use Node 22 or newer. Run `npm run dev` and visit [the local game](http://127.0.0.1:4178/). No build or package install is needed for play. Use a WebGL 2 browser with audio enabled.

- `npm test` checks road routing, redirection, walking and the rail loop.
- With development dependencies installed via `npm install` and Google Chrome available, `npm run playtest` drives Chrome with pointer and touch input. It serves local files through Playwright interception and writes screenshots to `qa/`. Set `GAME_URL` to the hosted URL to run the public phone-sized smoke test.
- `npm run vendor` regenerates the local Three.js bundle from `src/engine.js`. The [Three.js license](vendor/LICENSE) and [voice provenance](audio/PROVENANCE.md) are included.

This is a static GitHub Pages project. It uses relative URLs and no remote APIs, ads, app analytics, login or saved profile. Game state resets on reload. Browser tests on a desktop do not establish performance, sound quality or ease of use on a physical phone.
