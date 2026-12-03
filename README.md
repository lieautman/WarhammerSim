# Warhammer Sim

## Development

Install dependencies with `npm install`, then run `npm start` to start the Vite
development server at <http://localhost:5173>.

## Build and deploy

Run `npm run build` to create a production build in `build/`. The project is
configured for deployment at <http://lieautman.github.io/WarhammerSim>; run
`npm run deploy` to publish the build with GitHub Pages.

## Model images

When a model is added, its background is automatically set to the first
matching image from Openverse. No API key is required. Results are filtered to
CC0, public domain, CC BY, or CC BY-SA images. Hover over the model to see the
creator, source, and license links.

## Units and controls

The right panel lets you add units at a chosen model count and resize units
already on the board. Maximum sizes are loaded from the Warhammer 40,000 10th
edition catalogues used by New Recruit and maintained by
[BSData](https://github.com/BSData/wh40k-10e).
Some uncovered datasheets have manually verified 10th-edition composition
limits. Names with no available limit default to one model; the unit picker
reports how many entries use this fallback.

Ctrl+Shift+click a model to select its whole unit. Hold Ctrl and move the mouse
to move selected models together. Hover a model and press Delete to remove it;
removing a unit's last model removes that unit.

## Game sessions

The current game and its history are automatically saved in this browser. Use
the game menu's **Export session** and **Import session** options to back up or
move a session as a JSON file.

## Tests

Run `npm test` to start the Vitest test runner.
