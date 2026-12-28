# Little World 3D

[Play in a browser](https://bobuel.github.io/LittleWorld/)

Tap a building to walk to Cars, Home, Firehouse, Construction, Emergency or Shop & Cook. Tap the station to board the train and ride around the island. The map button returns you to the town.

Tap the smiling cloud in the upper left of the map for Weather. Make it rain, tap a puddle to jump in, play in the snow or bring out the sun for a rainbow. The night sky and Home window show the current Moon phase, estimated from the device clock with north up. No location permission is needed.

The [original Cars game](https://bobuel.github.io/LittleWorld/cars.html) is still available. Tap a vehicle to walk over and hear it say hello. Tap again on its door or the bouncing arrow to climb in.

Try the yellow button to invite passengers aboard, spray water, flash emergency lights, open an ambulance, move boxes or pause the train. The water drop sends any road vehicle to the car wash.

## Running locally

Use Node 22 or newer. Run `npm run dev` and visit [the local game](http://127.0.0.1:4178/). No build or package install is needed for play. Use a WebGL 2 browser with audio enabled.

- `npm test` checks road routing, redirection, walking the rail loop and Moon phases.
- `node v2/weather-check.mjs` exercises the Weather controls, sounds, repeat jumps, screen rotation and Home window in Chrome.
- With development dependencies installed via `npm install` and Google Chrome available, `npm run playtest` drives Chrome with pointer and touch input. It serves local files through Playwright interception and writes screenshots to `qa/`. Set `GAME_URL` to the hosted URL to run the public phone-sized smoke test.
- `npm run playtest:cars` checks the original Cars game.
- `npm run vendor` regenerates the local Three.js bundle from `src/engine.js`. The [Three.js license](vendor/LICENSE) and [voice provenance](audio/PROVENANCE.md) are included.

This is a static GitHub Pages project. It uses relative URLs and no remote APIs, ads, app analytics, login or saved profile. Game state resets on reload. Browser tests on a desktop do not establish performance, sound quality or ease of use on a physical phone.
