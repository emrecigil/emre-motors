# Emre Motors

A cinematic single-page site for a fictional luxury car dealership, built with
React and Three.js. The hero section renders a real 3D car you can drive off the
screen by holding down a gas pedal.

> **Emre Motors is a fictional brand.** This is a portfolio project — the company,
> address, phone numbers and statistics are all invented.

## The gas pedal

The hero is the centrepiece. Hold the pedal in the bottom-right corner and the
car accelerates: the wheels spin at a speed derived from the actual forward
velocity, the camera pulls back and widens its field of view, engine audio fades
in, and motion blur builds up. When the car leaves the frame the page hands off
to the vehicles section on its own.

Let go early and the physics reverse — the car decelerates and coasts back to its
starting mark instead of snapping. Throttle state lives in a tiny external store
(`src/store/throttle.js`) rather than React state, so the 3D scene can read it
every frame inside `useFrame` without triggering a re-render.

## Stack

| | |
|---|---|
| [React 19](https://react.dev) | UI |
| [Three.js](https://threejs.org) via [React Three Fiber](https://r3f.docs.pmnd.rs) | 3D scene, model loading, lighting |
| [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) | bloom and motion blur |
| [GSAP](https://gsap.com) + ScrollTrigger | scroll-driven timelines and reveals |
| [Lenis](https://lenis.darkroom.engineering) | smooth scrolling |
| [Vite](https://vite.dev) | build tooling |

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
```

## How it is put together

```
src/
├── App.jsx                  section layout, Lenis setup, scroll orchestration
├── store/throttle.js        frame-loop throttle state, deliberately outside React
├── components/
│   ├── Hero.jsx             headline animation, gas pedal mount
│   ├── GasPedal.jsx         press-and-hold control (pointer + touch + keyboard)
│   ├── Scene3D.jsx          canvas, lighting, camera rig, post-processing
│   ├── CarModel.jsx         GLB loading, wheel spin, drive-off physics
│   ├── PlaceholderCar.jsx   procedural fallback car when no GLB is present
│   ├── Loader.jsx           holds the curtain until the scene has really drawn
│   ├── Vehicles.jsx         car catalogue (CARS) and grid
│   ├── About.jsx            copy and animated stat counters
│   ├── Contact.jsx          showroom details (INFO), form, map embed
│   ├── Navbar.jsx           scroll-aware header
│   └── Footer.jsx
└── styles/index.css         design tokens in :root, then component styles
```

The loader is worth a note: it waits for a `emremotors:scene-ready` event that
`CarModel` fires two frames after the model first renders — the first frame is
spent compiling shaders. Waiting on the event instead of on the asset load means
the curtain never lifts on a half-drawn scene.

## Swapping in your own content

- **Brand name** — `src/components/Navbar.jsx`, `Footer.jsx`, `index.html`
- **Logo** — replace `public/logo.png`. If your source has a solid black
  background, run `node scripts/crop-logo.mjs my-logo.png` to convert it to
  transparency and trim the margins
- **Showroom details** — `INFO` and `MAP_QUERY` in `src/components/Contact.jsx`
- **Vehicle list** — `CARS` in `src/components/Vehicles.jsx`
- **Vehicle photos** — `public/images/cars/<slug>.jpg`, matching each car's
  `slug`. A missing photo degrades to a monogram gradient rather than breaking
- **Stats** — `STATS` in `src/components/About.jsx`
- **Colour palette** — `:root` in `src/styles/index.css`

### Using a different 3D model

1. Drop a `.glb` into `public/models/`.
2. Point `GLB_PATH` at it in `src/components/CarModel.jsx`.
3. Check the fit with `node scripts/inspect-glb.mjs public/models/yours.glb`,
   which reports bounding box and orientation. The car should be about 4.4 units
   long with its nose pointing along +x — adjust `scale` / `rotation` if not.
4. `node scripts/inspect-wheels.mjs` lists mesh clusters so you can identify
   which nodes to spin as wheels.

Setting `USE_GLB = false` skips model loading entirely and renders the procedural
`PlaceholderCar` instead, which is useful when you have no model at hand.

## Developer scripts

These drive a real Chrome through `puppeteer-core` and write screenshots to
`/tmp`. They expect Chrome at the default location for your OS; override with
`CHROME_PATH=/path/to/chrome`.

```bash
node scripts/screenshot.mjs        # hero / mid-scroll / vehicles captures
node scripts/test-pedal.mjs        # end-to-end gas pedal run
node scripts/test-firstload.mjs    # loader and first-paint behaviour
node scripts/check-map.mjs         # contact section render
```

## Credits

Third-party assets bundled for the demo, with rights held by their original
authors:

- **3D model** — *2018 Ferrari 812 Superfast*, sourced from Sketchfab and used
  here for non-commercial demonstration. Check the model page for its exact
  licence and attribution requirements before reusing it.
- **Vehicle photographs** — manufacturer press images of the Ferrari SF90,
  Porsche 911 GT2 RS, Lamborghini Huracán, Rolls-Royce Cullinan, Cadillac
  Escalade and Mercedes-Maybach S680. Copyright remains with the respective
  manufacturers.
- **Engine audio** — short royalty-free ignition sample.

Vehicle names and marques belong to their respective manufacturers and appear
here only to describe the demo catalogue.
