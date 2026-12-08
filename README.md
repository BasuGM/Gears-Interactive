# GearLab

GearLab is an interactive guide to how mechanical transmissions change speed, torque, direction, and movement. It includes six live mechanisms, ten gear profiles, eight Gear Studio presets, visual lessons, examples, and a comparison table.

## Run locally

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open the address printed by Next.js.

## Build and verify

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run build` exports the website to `out/`, including each gear detail page. Use `npm run preview` to serve that directory at [http://127.0.0.1:4173](http://127.0.0.1:4173). Set `GEARLAB_PORT` to choose a different preview port. The export can also be copied to a static server that serves directory index files.

## Architecture

- `src/lib/engine.ts` handles signed kinematics, planetary assembly checks, ideal torque, rack travel, and cached involute-based profiles. It has no browser or React dependencies.
- `src/components/gear-art.tsx` translates those results into SVG diagrams. A shared animation clock advances visible diagrams and writes transforms directly. Display speed is compressed independently of the engineering measurements.
- `src/components/simulator.tsx` contains the simulation controls and readouts reused by Studio, gear pages, and applications. Studio stores its last valid mechanism configuration and display preferences in versioned browser storage.
- `src/lib/gears.ts` drives the encyclopedia, illustrations, comparison table, and static detail routes.

Shaft speeds and rack travel model ideal kinematics. The simplified SVG profiles and projections are intended for learning, with ideal torque values labeled where used.

References for geometry and planetary kinematics are [KHK’s gear dimensions guide](https://khkgears.net/new/gear_knowledge/gear_technical_reference/calculation_gear_dimensions.html) and [Jönköping University’s Applied Mechanics text](https://mechanics.ju.se/MachineElements/planetary-gears.html).
