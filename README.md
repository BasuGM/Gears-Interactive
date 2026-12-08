# GearLab

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Gears-Interactive/actions/workflows/nextjs.yml/badge.svg?branch=main&event=push)](https://github.com/BasuGM/Gears-Interactive/actions/workflows/nextjs.yml)

**Motion. Perfectly transmitted.** GearLab is an interactive guide to how gears change speed, torque, and direction. Explore ten mechanisms, experiment with six live simulations, and see how the same principles apply to a bicycle, a watch, and a car.

![The GearLab homepage with three intermeshing copper and steel gears, plus links to the catalogue and Studio.](docs/images/hero.webp)

The homepage starts with the whole assembly. Scroll to see where two teeth meet, then look inside a planetary gearset.

## Quick start

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open [GearLab locally](http://localhost:3000/) or go straight to [Gear Studio](http://localhost:3000/studio/).

## Screens

### Gear Studio

Pick a preset, change the tooth counts or input speed, and see the output change immediately. The planetary preset lets you hold different members fixed and compare the resulting motion. Playback, manual rotation, and overlays help you inspect the mesh. Studio remembers your last configuration in this browser.

![Gear Studio showing a planetary gearset with the ring fixed, the sun driven, and the carrier as output. The measurements run beneath the canvas.](docs/images/studio.webp)

### Gear catalogue

Compare straight spur teeth with angled helical teeth, then explore eight more mechanisms. Each detail page explains the mechanical advantage and common applications. Six of the pages include live simulations.

![The gear catalogue compares a pair of spur gears with a close-up of helical teeth.](docs/images/gear-catalogue.webp)

### Engineering fundamentals

Change the inputs and follow the ratio, torque, and power. Select a geometry term to highlight it on a meshing pair, or unwind a tangent to trace an involute tooth profile.

![The geometry lesson highlights the pitch circle on a copper gear beside selectable labels for addendum, dedendum, and other tooth features.](docs/images/geometry.webp)

### Real-world applications

Shift a transmission, resize a bicycle sprocket, explore a watch reduction, or turn a steering rack by hand. Each example puts the main control beside its measurements and keeps the full parameters within reach.

![The bicycle drivetrain example shows a chain, two sprockets, the front sprocket tooth control, and a live wheel-speed readout.](docs/images/bicycle.webp)

### Compare

Choose any two gear types to compare shaft orientation, reduction, smoothness, noise, axial load, efficiency, manufacturing complexity, and common uses.

![Spur and helical gears shown side by side above a table comparing their mechanical properties.](docs/images/compare.webp)

## How it works

The simulation engine calculates signed shaft speeds, ideal torque, gear geometry, and rack travel from the selected parameters. The SVG renderer keeps each component in phase and scales the animation speed for visibility. The readouts use the configured RPM. Studio settings and display preferences are stored locally in the browser.

| Area | Source |
| --- | --- |
| Kinematics, planetary assembly checks, and gear profiles | [Engine](src/lib/engine.ts) |
| SVG mechanisms, machined artwork, and the shared frame clock | [Gear diagrams](src/components/gear-art.tsx), [product artwork](src/components/product-art.tsx), [clock](src/lib/clock.ts) |
| Simulator controls, readouts, and saved preferences | [Simulator](src/components/simulator.tsx), [Studio store](src/lib/studio-store.ts) |
| Catalogue and comparison data | [Gear definitions](src/lib/gears.ts) |

The simulations illustrate ideal kinematics and label ideal torque where shown. For the underlying geometry, see [KHK’s gear dimensions guide](https://khkgears.net/new/gear_knowledge/gear_technical_reference/calculation_gear_dimensions.html) and [Jönköping University’s Applied Mechanics text](https://mechanics.ju.se/MachineElements/planetary-gears.html).

## Build and verify

```sh
npm run build
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
```

The static export lands in `out/`. Run `npm run preview` to serve a normal export at [http://127.0.0.1:4173](http://127.0.0.1:4173). Set `GEARLAB_PORT` to choose a different preview port.

## GitHub Actions and Pages

The [CI workflow](.github/workflows/nextjs.yml) runs on pushes and pull requests to `main`. It checks the static build, TypeScript, Vitest, and Playwright.

The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main` or by manual dispatch. It reads the Pages base path, builds the static export, and deploys `out/` through the `github-pages` environment. For the first deployment, set **Settings → Pages → Source** to **GitHub Actions**. The default project address is [basugm.github.io/Gears-Interactive/](https://basugm.github.io/Gears-Interactive/). [GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

To build the same repository-prefixed export locally, run

```sh
NEXT_PUBLIC_BASE_PATH=/Gears-Interactive npm run build
```

Serve that export under `/Gears-Interactive/` to preview it. A regular `npm run build` builds for the host root. [Next.js base path documentation](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath)
