import { Canvas } from "@react-three/fiber";
import { Component, Suspense, useCallback, useEffect, useState } from "react";
import { PerformanceMonitor, Preload, SoftShadows } from "@react-three/drei";
import { EffectComposer, ToneMapping } from "@react-three/postprocessing";
import Background from "./components/Background";
import Atmosphere from "./components/Atmosphere";
import Water from "./components/Water";
import BombModel from "./components/BombModel";
import Explosion from "./components/Explosion";
import BombOnGround from "./components/BombOnGround";
import ConnectionPreview from "./components/ConnectionPreview";
import Overlay from "./components/Overlay";
import LoadingScreen from "./components/LoadingScreen";
import CameraRig from "./components/CameraRig";
import { useParallax } from "./lib/settings";
import { useT } from "./lib/i18n";
import StartScreen from "./screens/StartScreen";
import {
  SUN_COLOR,
  SUN_POSITION,
  WATER_POSITION,
  EXPLOSION_POSITION,
  EXPLOSION_FUSE,
  WATER_SIZE,
} from "./config/scene";

// If one 3D asset fails to load, drop the scene (the menu stays usable) instead
// of letting the error unmount the whole app to a white page.
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error("Scene failed to load:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const IS_TOUCH =
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: coarse)").matches;

const App = () => {
  const [effects, setEffects] = useState(!IS_TOUCH);
  // The active screen is a component, so state stores it as a function.
  const parallaxOn = useParallax();
  const t = useT();
  const [Screen, setScreen] = useState(() => StartScreen);
  // The menu only mounts once loading is done, so its intro animation plays
  // as the loading screen fades out.
  const [loaded, setLoaded] = useState(false);
  const onLoaded = useCallback(() => setLoaded(true), []);
  const goTo = (next) => setScreen(() => next);
  // A screen without its own view keeps the start camera.
  const screenView = Screen.view ?? StartScreen.view;

  const view = screenView;

  // Tab title: just the name on the main menu, then "Defuse It · Screen".
  useEffect(() => {
    document.title = Screen.title ? `Defuse It · ${t(Screen.title)}` : "Defuse It";
  }, [Screen, t]);

  return (
    <div className="app">
      <Canvas
        shadows
        dpr={IS_TOUCH ? [1, 1.25] : [1, 1.5]}
        camera={{ position: StartScreen.view.position, fov: 60 }}
      >
        <PerformanceMonitor onDecline={() => setEffects(false)} />
        <CameraRig
          position={view.position}
          target={view.target}
          parallax={IS_TOUCH || !parallaxOn ? 0 : (view.parallax ?? 0)}
        />
        <SoftShadows size={8} samples={12} focus={0.6} />
        <SceneBoundary>
        <Suspense fallback={null}>
          <Background />
          {/* Its own boundary, so a model still loading never blanks the scene. */}
          <Suspense fallback={null}>
            <BombModel />
          </Suspense>
          {/* The modules that blink while the bomb connects. */}
          {Screen.preview && (
            <Suspense fallback={null}>
              <ConnectionPreview />
            </Suspense>
          )}
          {/* Mounted already on the manual screen (waiting), so the explosion's
              shaders and textures are ready when the bomb goes off. */}
          {(Screen.explosion || Screen.preloadExplosion) && (
            <>
              <Suspense fallback={null}>
                <BombOnGround
                  position={EXPLOSION_POSITION}
                  fuse={EXPLOSION_FUSE}
                  play={!!Screen.explosion}
                />
              </Suspense>
              <Explosion
                position={EXPLOSION_POSITION}
                delay={EXPLOSION_FUSE}
                play={!!Screen.explosion}
              />
              <Preload all />
            </>
          )}
          <Atmosphere sunPosition={SUN_POSITION} sunColor={SUN_COLOR} />
          <Water
            position={WATER_POSITION}
            size={WATER_SIZE}
            sunPosition={SUN_POSITION}
            sunColor={SUN_COLOR}
          />
        </Suspense>
        </SceneBoundary>
        {effects && (
          <EffectComposer multisampling={0}>
            <ToneMapping />
          </EffectComposer>
        )}
      </Canvas>
      {loaded && <Overlay Screen={Screen} onChange={goTo} />}
      <LoadingScreen onDone={onLoaded} />
    </div>
  );
};

export default App;
