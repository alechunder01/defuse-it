import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  EdgesGeometry,
  Euler,
  Matrix4,
  MathUtils,
  Quaternion,
  Raycaster,
  Vector2,
  Vector3,
} from "three";
import { usePlan } from "../lib/plan";
import { PLAN_MAX_CELL, PLAN_MAX_EXTENT, PLAN_SPACING, TABLE } from "../config/scene";
import { getModel } from "./modules";
import { getOrientation } from "../lib/orientation";


const WHITE = new Color("#ffffff");

const COLORS = {
  core: "#e5e7eb",
  bad: "#f87171",
  ghost: "#cfeaff",
};

// Marks a cell where a module is still needed: a cool white hologram of the
// module, lying on the table: a glass base, corner brackets, a thin "+", a
// wireframe box and a scan line that rises through it. It is all additive and
// pulses by changing the colour, so it can also fade out with its group.
const HOLO = new Color("#cfeaff");

const Holo = ({ k, position, rotation, children }) => (
  <mesh position={position} rotation={rotation} userData={{ k }}>
    {children}
    <meshBasicMaterial
      color={HOLO}
      transparent
      depthWrite={false}
      blending={AdditiveBlending}
      toneMapped={false}
    />
  </mesh>
);

const Needed = ({ cell }) => {
  const root = useRef();
  const scan = useRef();
  const s = cell * 0.84; // side of the hologram
  const half = s / 2;
  const height = cell * 0.45;
  const bracket = cell * 0.2;
  const line = cell * 0.025;
  const flat = [-Math.PI / 2, 0, 0];
  const frame = useMemo(() => new EdgesGeometry(new BoxGeometry(s, height, s)), [s, height]);
  useEffect(() => () => frame.dispose(), [frame]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
    root.current.traverse((o) => {
      if (o.userData.k !== undefined) o.material.color.copy(HOLO).multiplyScalar(o.userData.k * pulse);
    });
    // The scan line rises through the box and fades at both ends.
    const f = (t * 0.55) % 1;
    scan.current.position.y = f * height;
    scan.current.material.color.copy(HOLO).multiplyScalar(0.55 * Math.sin(f * Math.PI));
  });

  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  return (
    <group ref={root} position-y={0.004}>
      <Holo k={0.16} rotation={flat}>
        <planeGeometry args={[s, s]} />
      </Holo>
      {corners.map(([sx, sz]) => (
        <group key={`${sx}${sz}`} position={[sx * half, 0.001, sz * half]}>
          <Holo k={1} position={[-sx * (bracket / 2 - line / 2), 0, 0]} rotation={flat}>
            <planeGeometry args={[bracket, line]} />
          </Holo>
          <Holo k={1} position={[0, 0, -sz * (bracket / 2 - line / 2)]} rotation={flat}>
            <planeGeometry args={[line, bracket]} />
          </Holo>
        </group>
      ))}
      <Holo k={0.9} position={[0, 0.001, 0]} rotation={flat}>
        <planeGeometry args={[cell * 0.32, line]} />
      </Holo>
      <Holo k={0.9} position={[0, 0.001, 0]} rotation={flat}>
        <planeGeometry args={[line, cell * 0.32]} />
      </Holo>
      <lineSegments geometry={frame} position-y={height / 2} userData={{ k: 0.4 }}>
        <lineBasicMaterial
          color={HOLO}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>
      <mesh ref={scan} rotation={flat}>
        <planeGeometry args={[s, s]} />
        <meshBasicMaterial
          color={HOLO}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

// Smooth 0..1..0 pulse, about once every second and a half.
const pulse = (t) => 0.5 - 0.5 * Math.cos(t * 4.2);

// Fades its children in and out (for a module that is too much). The glb
// models share their materials, so this module's own copies are made first;
// otherwise every module of the same kind would fade with it.
const Blink = ({ children }) => {
  const ref = useRef();
  const materials = useRef([]);

  useLayoutEffect(() => {
    const own = [];
    ref.current.traverse((o) => {
      if (!o.isMesh) return;
      o.material = Array.isArray(o.material)
        ? o.material.map((m) => m.clone())
        : o.material.clone();
      for (const m of [].concat(o.material)) {
        m.transparent = true;
        own.push(m);
      }
    });
    materials.current = own;
    return () => own.forEach((m) => m.dispose());
  }, []);

  useFrame(({ clock }) => {
    const opacity = 0.12 + 0.88 * pulse(clock.elapsedTime);
    for (const m of materials.current) m.opacity = opacity;
  });

  return <group ref={ref}>{children}</group>;
};

// The red plate under a module that is too much, pulsing with it.
const BadPlate = ({ cell }) => {
  const ref = useRef();
  useFrame(({ clock }) => {
    ref.current.opacity = 0.25 + 0.5 * pulse(clock.elapsedTime);
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
      <planeGeometry args={[cell, cell]} />
      <meshBasicMaterial ref={ref} color={COLORS.bad} transparent />
    </mesh>
  );
};

// Grows from nothing when it first appears.
const Pop = ({ position, children }) => {
  const ref = useRef();
  useFrame((_, delta) => {
    const s = MathUtils.damp(ref.current.scale.x, 1, 10, Math.min(delta, 0.05));
    ref.current.scale.setScalar(s);
  });
  return (
    <group ref={ref} position={position} scale={0.001}>
      {children}
    </group>
  );
};

// One cell of the plan: the module's 3D model, or a placeholder box where one
// is still needed.
const Cube = ({ item, cell, position }) => {
  const ghost = item.state === "ghost";
  const found = ghost ? undefined : getModel(item.kind);
  const h = cell * 0.55;

  let body;
  if (ghost) {
    body = <Needed cell={cell} />;
  } else if (found) {
    body = (
      <group scale={cell}>
        <found.Model />
      </group>
    );
  } else {
    // No model for this kind yet: a plain box.
    body = (
      <mesh position-y={h / 2} castShadow receiveShadow>
        <boxGeometry args={[cell * 0.9, h, cell * 0.9]} />
        <meshStandardMaterial color={item.state === "bad" ? COLORS.bad : COLORS.core} roughness={0.6} />
      </mesh>
    );
  }

  return (
    <Pop position={position}>
      {item.state === "bad" ? <Blink>{body}</Blink> : body}
      {item.state === "bad" && <BadPlate cell={cell} />}
    </Pop>
  );
};

// Hovering the bomb tips it towards the viewer so the faceplates show, and it
// turns a little with the mouse (only the bomb, not the whole scene).
const HOLD_ZOOM = 1.3; // how much bigger it looks on screen than it does now
const HOLD_RISE = 0.2; // how far it rises on screen, as a share of its width
const HOVER_LEAN = 0.35; // radians it leans towards the mouse, at most
const HOLD_RADIUS = 2.2; // how far the mouse may stray (in bomb widths) before it is put down

// A light hanging above the bomb, so it is not dark whatever the sun does.
const LAMP_HEIGHT = 0.7; // above the table
const LAMP_FORWARD = 0.25; // towards the camera, so the faceplates catch it
const LAMP_INTENSITY = 0.9; // raise it for a brighter bomb
const LAMP_COLOR = "#fff4e0";

// The bomb plan as cubes standing on the table. Shrinks away when no screen
// publishes a plan.
const BombModel = () => {
  const plan = usePlan();
  const last = useRef(null);
  const group = useRef();
  const tilt = useRef();
  const hit = useRef();
  const pointer = useRef(new Vector2(9, 9)); // mouse in canvas coordinates, -1..1
  const aim = useRef({ held: false });
  const ghosts = useRef();
  const caster = useRef(new Raycaster());
  if (plan) last.current = plan;

  // Follow the mouse over the canvas; ignore it over the HTML panels.
  const gl = useThree((st) => st.gl);
  useEffect(() => {
    const onMove = (e) => {
      const r = gl.domElement.getBoundingClientRect();
      const onUi = e.target.closest?.("button, .bs-side, .bs-rotate, .modal-backdrop");
      if (onUi || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        pointer.current.set(9, 9);
        return;
      }
      pointer.current.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
      );
    };
    const onLeave = () => pointer.current.set(9, 9);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [gl]);

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = MathUtils.damp(group.current.scale.x, plan ? 1 : 0, 8, dt);
    group.current.scale.setScalar(Math.max(s, 0.0001));
    group.current.visible = s > 0.01;

    const t = tilt.current;
    const h = hit.current;
    if (!t || !h) return;

    // Pick the bomb up when the mouse touches it. Once held it stays held
    // until the mouse moves well away from it (or onto a panel).
    const aspect = size.width / size.height;
    const mouse = pointer.current;
    const center = group.current.position.clone().project(camera);
    const half = h.geometry.parameters.width / 2;
    const edge = group.current.position.clone().add(new Vector3(half, 0, 0)).project(camera);
    const radius = Math.max(0.25, Math.abs(edge.x - center.x) * aspect * HOLD_RADIUS);
    const away = Math.hypot((mouse.x - center.x) * aspect, mouse.y - center.y);
    const a = aim.current;
    if (plan && mouse.x < 5) {
      if (!a.held) {
        caster.current.setFromCamera(mouse, camera);
        if (caster.current.intersectObject(h).length) a.held = true;
      } else if (away > radius) {
        a.held = false;
      }
    } else {
      a.held = false;
    }
    const on = a.held;

    // Held: the bomb turns its faceplates straight at the camera, then leans
    // a little towards the mouse.
    const toCamera = camera.position.clone().sub(group.current.position).normalize();
    // Keep it upright: the top edge of the bomb (its -z side) points to the
    // top of the screen, so it never rolls sideways.
    const screenUp = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const zAxis = screenUp.addScaledVector(toCamera, -screenUp.dot(toCamera)).normalize().negate();
    const xAxis = new Vector3().crossVectors(toCamera, zAxis);
    const face = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(xAxis, toCamera, zAxis));
    const lean = new Quaternion().setFromEuler(
      new Euler(
        on ? -MathUtils.clamp((mouse.y - center.y) / radius, -1, 1) * HOVER_LEAN : 0,
        on ? MathUtils.clamp(((mouse.x - center.x) * aspect) / radius, -1, 1) * HOVER_LEAN : 0,
        0,
        "YXZ",
      ),
    );
    // The player's own rotation (controls, later an accelerometer) is applied
    // on top of whatever the bomb is doing.
    const o = getOrientation();
    const turn = new Quaternion().setFromEuler(
      new Euler(MathUtils.degToRad(o.pitch), MathUtils.degToRad(o.yaw), MathUtils.degToRad(o.roll), "YXZ"),
    );
    const target = turn.multiply(on ? lean.multiply(face) : new Quaternion());
    t.quaternion.slerp(target, 1 - Math.exp(-6 * dt));
    // Held: it moves along the line of sight to the camera, so it stays where
    // it is on the screen but looks HOLD_ZOOM times bigger than it does now,
    // and it rises a little (a share of its current on-screen width).
    let hold = new Vector3();
    const heldScale = 1;
    if (on) {
      const forward = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const depth = group.current.position.clone().sub(camera.position).dot(forward);
      const width = Math.abs(edge.x - center.x) * aspect * 2; // on-screen width, in screen units
      const ray = new Vector3(center.x, center.y + width * HOLD_RISE, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize();
      const t = depth / HOLD_ZOOM / ray.dot(forward);
      hold = camera.position.clone().addScaledVector(ray, t).sub(group.current.position);
    }
    // Turn around the middle of the bomb and keep every corner above the
    // table, so tipping it never pushes it into (or drags it along) the table.
    const mid = new Vector3(0, 0.03, 0);
    hold.add(mid.clone().sub(mid.clone().applyQuaternion(t.quaternion)));
    let low = 0;
    for (const sx of [-1, 1]) {
      for (const sy of [0, 0.06]) {
        for (const sz of [-1, 1]) {
          low = Math.min(low, new Vector3(sx * half, sy, sz * half).applyQuaternion(t.quaternion).y + hold.y);
        }
      }
    }
    hold.y -= low;
    t.position.set(
      MathUtils.damp(t.position.x, hold.x, 6, dt),
      MathUtils.damp(t.position.y, hold.y, 6, dt),
      MathUtils.damp(t.position.z, hold.z, 6, dt),
    );
    t.scale.setScalar(MathUtils.damp(t.scale.x, heldScale, 6, dt));

    // The "+" placeholders and the outline fade away while the bomb is held.
    const g = ghosts.current;
    if (g) {
      const k = MathUtils.damp(g.userData.k ?? 1, on ? 0 : 1, 8, dt);
      g.userData.k = k;
      g.visible = k > 0.01;
      g.traverse((o) => {
        for (const m of [].concat(o.material ?? [])) {
          m.transparent = true;
          m.userData.base ??= m.opacity;
          m.opacity = m.userData.base * k;
        }
      });
    }
  });

  const shown = last.current;
  let content = null;
  if (shown) {
    const { rect, items } = shown;
    // Centre and size the plan on everything drawn: the modules, the
    // placeholders and the outline of the rectangle to fill.
    const cells = rect
      ? [...items, { x: rect.x0, y: rect.y0 }, { x: rect.x0 + rect.w - 1, y: rect.y0 + rect.h - 1 }]
      : items;
    const minX = Math.min(...cells.map((c) => c.x));
    const maxX = Math.max(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
    const maxY = Math.max(...cells.map((c) => c.y));
    const size = Math.max(maxX - minX + 1, maxY - minY + 1);
    const cell = Math.min(PLAN_MAX_CELL, PLAN_MAX_EXTENT / (size * PLAN_SPACING));
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const at = (x, y) => [(x - midX) * cell * PLAN_SPACING, (midY - y) * cell * PLAN_SPACING];
    // Corners of the outline (only drawn when there is a rectangle to fill).
    const [left, top] = rect ? at(rect.x0 - 0.5, rect.y0 + rect.h - 0.5) : [0, 0];
    const [right, bottom] = rect ? at(rect.x0 + rect.w - 0.5, rect.y0 - 0.5) : [0, 0];
    const lift = 0.004;
    const extent = size * cell * PLAN_SPACING * 1.15;
    content = (
      <>
        <mesh ref={hit} position-y={0.03} visible={false}>
          <boxGeometry args={[extent, 0.06, extent]} />
        </mesh>
        <group ref={ghosts}>
        {rect && <Line
          points={[
            [left, lift, top],
            [right, lift, top],
            [right, lift, bottom],
            [left, lift, bottom],
            [left, lift, top],
          ]}
          color={COLORS.ghost}
          lineWidth={2}
          dashed
          dashSize={0.02}
          gapSize={0.015}
          transparent
          opacity={0.9}
        />}
        {/* The placeholders and the outline stay on the table while the bomb lifts. */}
        {items.filter((i) => i.state === "ghost").map((item) => {
          const [x, z] = at(item.x, item.y);
          return (
            <Cube
              key={`${item.x},${item.y},${item.kind}`}
              item={item}
              cell={cell}
              position={[x, 0, z]}
            />
          );
        })}
        </group>
        <group ref={tilt}>
        {items.filter((i) => i.state !== "ghost").map((item) => {
          const [x, z] = at(item.x, item.y);
          return (
            <Cube
              key={`${item.x},${item.y},${item.kind}`}
              item={item}
              cell={cell}
              position={[x, 0, z]}
            />
          );
        })}
        </group>
      </>
    );
  }

  return (
    <group ref={group} position={[TABLE.x, TABLE.y, TABLE.z]} scale={0.0001}>
      <pointLight
        position={[0, LAMP_HEIGHT, LAMP_FORWARD]}
        color={LAMP_COLOR}
        intensity={LAMP_INTENSITY}
        decay={2}
      />
      {content}
    </group>
  );
};

export default BombModel;
