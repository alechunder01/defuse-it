# Bomba (frontend)

A React app that shows a 3D scene (a model, a sky and animated water) as the backdrop, with a 2D start screen (HTML) layered on top.

**Stack:** Vite, React, Three.js via `@react-three/fiber`, `drei` helpers, `@react-three/postprocessing`, plain CSS.

## Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run lint     # oxlint
```

## Project structure

```
index.html            page shell: one #root div, loads src/main.jsx
src/
  main.jsx            mounts <App /> and imports the CSS
  App.jsx             the hub: canvas, sun, water placement, post-processing
  index.css           all the styles (plain CSS)
  components/
    Background.jsx    loads and shows models/scene.glb, enables shadows
    Atmosphere.jsx    sky, fog, lights, sun with shadows, reflections
    Water.jsx         animated water surface
    CameraRig.jsx     eases the camera to a position/target
    Overlay.jsx      HTML layer over the canvas, shows the active screen
  screens/
    StartScreen.jsx  logo and menu; has its own camera pose
    SetupScreen.jsx  "Please connect the bomb"; no pose, keeps the start camera
public/
  models/scene.glb    the 3D scene
  waternormals.png    tiling ripple texture for the water
  image.png           game logo
```

## How it works

### `App.jsx`
- **`IS_TOUCH`** detects phones and tablets. They get lower render resolution (`dpr`) and no post-processing, to stay smooth.
- **`SUN_POSITION` / `SUN_COLOR`** define the sun once. They are passed to `Atmosphere` (sky and light) and `Water` (reflection) so the glint matches the shadows.
- **`WATER_POSITION` / `WATER_SIZE`** place the water plane far behind the scene.
- **`<Canvas>`** is the 3D world, with shadows enabled. Inside it:
  - `PerformanceMonitor` switches post-processing off for good if the frame rate drops.
  - `CameraRig` moves the camera to the active screen's `view`.
  - `SoftShadows` blurs shadow edges.
  - `Suspense` holds `Background`, `Atmosphere` and `Water` until their assets finish loading.
  - `EffectComposer` with `ToneMapping` is the post-processing, only while `effects` is true.
- **`Screen` state** holds the active screen component. Its camera pose is `Screen.view`; a screen without one keeps the start camera.
- **`<Overlay>`** is the HTML UI drawn over the canvas.

### Components
- **`Background`** loads `scene.glb`, makes every mesh cast and receive shadows, and adds it to the world. `useGLTF.preload` starts the download early.
- **`Atmosphere`** handles the lighting and sky:
  - `Sky` is a procedural sky with the sun in the right place.
  - `fog` fades distant objects into pale haze.
  - `hemisphereLight` and `ambientLight` give soft fill light.
  - `directionalLight` is the sun. It casts shadows, but its shadow box only covers a 4×4 area around the main object.
  - `Environment preset="city"` supplies reflections.
- **`Water`** builds a surface with three-stdlib's `Water`. It tiles `waternormals.png` for ripples, reflects the sky and shows the sun's glint. `useFrame` advances the shader clock each frame so the ripples move.
- **`CameraRig`** sets `moving = true` whenever `position` or `target` changes. Each frame it eases the camera toward the goal with `MathUtils.damp` and calls `lookAt`. It stops once it is within 0.001 of both goals. `delta` is capped at 0.05 so a lag spike doesn't make the camera jump.
- **`Overlay`** renders the active screen. Its container has `pointer-events: none` so clicks pass through to the canvas, and `.btn` turns them back on.

### Screens
A screen file holds both its layout and its camera pose:

```js
StartScreen.view = {
  position: [0.005, 0.697, 0.085],
  target: [0.005, 0.163, 0.051],
};
```

Each screen gets an `onChange(Component)` prop. Calling it with another screen component switches to that screen, so screens import the ones they link to (`onChange(SetupScreen)`).

## Styling
Plain CSS, no framework, all in `src/index.css`. It starts with what every screen shares (`.screen`, `.btn`, the `fade-up` animation), followed by a section per component or screen. Class names are prefixed by the screen (`.start-logo`, `.setup-module`) to avoid clashes.

## Adding a screen
1. Create a component in `src/screens/` that takes `onChange`.
2. Give the root `className="screen my-screen"` to get the shared full-screen centered layout, and add a `/* My screen */` section for `.my-screen` to `src/index.css`.
3. Optionally set its camera at the bottom of the file with `MyScreen.view = { position, target }`.
4. Import it in the screen(s) that should link to it and call `onChange(MyScreen)`.
