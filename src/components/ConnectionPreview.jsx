import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Box3, Color, FrontSide, MathUtils, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { useBomb } from "../lib/bluetooth";
import { PLAN_MAX_CELL, TABLE } from "../config/scene";

const URL = "/models/modules/all_modules.glb";
// All the modules lie in one file, three cells wide.
const WIDTH = 3 * PLAN_MAX_CELL;

const GREEN = new Color("#4ade80");
const RED = new Color("#f87171");
const YELLOW = new Color("#fbbf24");
const MIN_OPACITY = 0.22;
const MAX_OPACITY = 0.58;

// While the bomb connects, every module blinks faintly on the table in green;
// if the connection fails they blink red instead (see BombConnection.jsx). Once
// connected they stay on at the strongest opacity of the blink, not blinking.
const ConnectionPreview = () => {
  const { scene } = useGLTF(URL);
  const { status, warning, unsupported } = useBomb();
  // No permission is a warning: yellow and steady. No Bluetooth in the browser
  // is a failure: red and blinking. (The browser's real support is ignored for
  // now; the debug buttons show the states.)
  const warn = status !== "connected" && warning;
  const failed = status === "error" || unsupported;
  const root = useRef();
  const fade = useRef(0);

  // A copy of the file, scaled to fit the table and standing on it, with a
  // material of its own per mesh to blink.
  const { model, scale, offset, materials } = useMemo(() => {
    const copy = scene.clone(true);
    copy.updateMatrixWorld(true);
    const box = new Box3().setFromObject(copy);
    const size = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    const list = [];
    const meshes = [];
    copy.traverse((o) => o.isMesh && meshes.push(o));
    // The file has parts inside parts. Drawn see-through they pile up, so the
    // sides (many layers) come out stronger than the top (few). A first pass
    // that only writes depth lets the colour pass draw just the nearest
    // surface, so the whole bomb is one even layer.
    // It is "transparent" only to be drawn in the same queue as the table's
    // blueprint (which is see-through), after it: an opaque depth pass would
    // run before the blueprint and hide it behind the bomb.
    const depthOnly = new MeshBasicMaterial({
      colorWrite: false,
      transparent: true,
      opacity: 1,
      side: FrontSide,
    });
    for (const o of meshes) {
      o.castShadow = false;
      o.receiveShadow = false;
      o.renderOrder = 2;
      // Flat, unlit colour: the shiny file materials reflect the sky.
      o.material = [].concat(o.material).map((m) => {
        const own = new MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          side: FrontSide,
          depthWrite: false,
          toneMapped: false,
        });
        // Only how light the part is: it shades the tint a little.
        const c = m.color ?? new Color("#ffffff");
        own.userData.shade = 0.8 + 0.2 * (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b);
        list.push(own);
        return own;
      });
      if (o.material.length === 1) o.material = o.material[0];
      const depth = new Mesh(o.geometry, depthOnly);
      depth.renderOrder = 1;
      o.add(depth);
    }
    return {
      model: copy,
      scale: WIDTH / size.x,
      offset: [-centre.x, -box.min.y, -centre.z],
      materials: list,
    };
  }, [scene]);

  useFrame(({ clock }, dt) => {
    const live = warn || failed || status === "connecting" || status === "connected";
    fade.current = MathUtils.damp(fade.current, live ? 1 : 0, 6, dt);
    root.current.visible = fade.current > 0.01;
    if (!root.current.visible) return;

    const colour = warn ? YELLOW : failed ? RED : GREEN;
    // The opacity glides up and down. Connecting is medium, failed is fast and
    // deep; a warning or no Bluetooth is slow and shallow; connected stays at
    // the top.
    const t = clock.elapsedTime;
    const wave = (speed) => 0.5 + 0.5 * Math.sin(t * speed);
    let level = 1;
    if (status !== "connected") {
      if (failed && !unsupported) level = wave(7);
      else if (warn || unsupported) level = 0.55 + 0.45 * wave(1.8);
      else level = wave(3);
    }
    const opacity = fade.current * MathUtils.lerp(MIN_OPACITY, MAX_OPACITY, level);
    for (const m of materials) {
      m.color.copy(colour).multiplyScalar(m.userData.shade);
      m.opacity = opacity;
    }
  });

  return (
    <group ref={root} position={[TABLE.x, TABLE.y, TABLE.z]} visible={false}>
      <group scale={scale}>
        <primitive object={model} position={offset} />
      </group>
    </group>
  );
};

export default ConnectionPreview;
