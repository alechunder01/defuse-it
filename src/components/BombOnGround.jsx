import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { getLastPlan } from "../lib/plan";
import { getModel } from "./modules";
import { PLAN_MAX_CELL, PLAN_MAX_EXTENT, PLAN_SPACING, GROUND_BOMB_SCALE } from "../config/scene";

// The bomb the players built, standing on the X. It shakes and blinks red
// while the fuse burns, then is gone at the moment of the explosion (the
// Explosion plays from `fuse` seconds on).
const FALLBACK = { items: [{ x: 0, y: 0, kind: "core", state: "core" }] };

const BombOnGround = ({ position, fuse, play = true }) => {
  const root = useRef();
  const body = useRef();
  const light = useRef();
  const startedAt = useRef(null);

  const plan = getLastPlan() ?? FALLBACK;
  const items = plan.items.filter((i) => i.state !== "ghost");
  const xs = items.map((i) => i.x);
  const ys = items.map((i) => i.y);
  const size = Math.max(Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1);
  const cell = Math.min(PLAN_MAX_CELL, PLAN_MAX_EXTENT / (size * PLAN_SPACING));
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;

  useFrame(({ clock }) => {
    if (!play) {
      // Waiting on the X: standing still until the fuse is lit.
      startedAt.current = null;
      root.current.visible = true;
      body.current.position.set(0, 0, 0);
      light.current.intensity = 0;
      return;
    }
    if (startedAt.current === null) startedAt.current = clock.elapsedTime;
    const t = clock.elapsedTime - startedAt.current;
    root.current.visible = t < fuse;
    if (t >= fuse) return;
    const k = t / fuse; // 0..1 along the fuse
    // Trembling that grows as the fuse burns down.
    const shake = 0.004 * GROUND_BOMB_SCALE * k * k;
    body.current.position.set(
      Math.sin(t * 61) * shake,
      Math.abs(Math.sin(t * 47)) * shake * 0.6,
      Math.cos(t * 53) * shake,
    );
    // Blinking faster and faster.
    const blink = Math.sin(t * (6 + 30 * k * k)) > 0 ? 1 : 0.15;
    light.current.intensity = 60 * blink * (0.4 + k);
  });

  return (
    <group ref={root} position={position} scale={GROUND_BOMB_SCALE}>
      <group ref={body}>
        {items.map((item) => {
          const found = getModel(item.kind);
          const x = (item.x - midX) * cell * PLAN_SPACING;
          const z = (midY - item.y) * cell * PLAN_SPACING;
          return (
            <group key={`${item.x},${item.y}`} position={[x, 0, z]}>
              {found ? (
                <group scale={cell}>
                  <found.Model />
                </group>
              ) : (
                <mesh position-y={cell * 0.25} castShadow>
                  <boxGeometry args={[cell * 0.9, cell * 0.5, cell * 0.9]} />
                  <meshStandardMaterial color="#9ca3af" />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
      <pointLight ref={light} position={[0, 0.15, 0]} color="#ff3b1f" intensity={0} distance={4} decay={2} />
    </group>
  );
};

export default BombOnGround;
