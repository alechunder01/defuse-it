import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";

const SMOOTHING = 4;
const PARALLAX_SMOOTHING = 3;
const DONE = 0.001;

// Glides the camera to `position`, looking at `target`, whenever they change.
// With `parallax` > 0 the camera also drifts around the target by up to that
// many units as the mouse moves. Without it, the rig stops updating once the
// camera arrives.
const CameraRig = ({ position, target, parallax = 0 }) => {
  const goalPos = useRef(new Vector3(...position));
  const goalTar = useRef(new Vector3(...target));
  const base = useRef(new Vector3(...position));
  const tar = useRef(new Vector3(...target));
  const drift = useRef(new Vector3());
  const mouse = useRef({ x: 0, y: 0 }); // -1..1, y up
  const moving = useRef(false);

  useEffect(() => {
    goalPos.current.set(...position);
    goalTar.current.set(...target);
    moving.current = true;
  }, [position, target]);

  useEffect(() => {
    if (!parallax) return;
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax]);

  useFrame(({ camera }, delta) => {
    const d = Math.min(delta, 0.05);
    const drifting = drift.current.lengthSq() > 1e-10;
    if (!moving.current && !parallax && !drifting) return;

    // Where the mouse pulls the camera (nothing when parallax is off).
    const pull = parallax ? mouse.current : { x: 0, y: 0 };
    drift.current.x = MathUtils.damp(drift.current.x, pull.x * parallax, PARALLAX_SMOOTHING, d);
    drift.current.y = MathUtils.damp(drift.current.y, pull.y * parallax * 0.5, PARALLAX_SMOOTHING, d);

    for (const a of ["x", "y", "z"]) {
      base.current[a] = MathUtils.damp(base.current[a], goalPos.current[a], SMOOTHING, d);
      tar.current[a] = MathUtils.damp(tar.current[a], goalTar.current[a], SMOOTHING, d);
    }
    camera.position.copy(base.current).add(drift.current);
    camera.lookAt(tar.current);

    if (
      base.current.distanceTo(goalPos.current) < DONE &&
      tar.current.distanceTo(goalTar.current) < DONE
    ) {
      moving.current = false;
    }
  });

  return null;
};

export default CameraRig;
