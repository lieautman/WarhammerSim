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

## Tests

Run `npm test` to start the Vitest test runner.
