import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  MathUtils,
  Quaternion,
  Vector3,
  Sprite,
  SpriteMaterial,
} from "three";

// A big explosion at `position`: a flash, a fireball, a shockwave, sparks and
// a long plume of smoke. It plays once from the moment it appears (after
// `delay` seconds, so the camera can get there first).
const FIRE = 170;
const RISING = 50; // fireballs shooting up into a column of flame
const SMOKE = 110;
const SPARKS = 520;
const STEM = 56; // dark smoke rising in a column, under the mushroom cloud
const DEBRIS = 80; // chunks of the bomb thrown out
const SIZE = 1.8; // scales the whole thing

const rand = (min, max) => min + Math.random() * (max - min);

// A soft round blob, used for every puff of fire and smoke.
const makeBlob = () => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
};

const FIRE_COLORS = ["#fff4c2", "#ffb347", "#ff5a1f", "#5a1a0a"].map((c) => new Color(c));
const tmp = new Color();

// Colour along a fire puff's life: white-hot, orange, red, then dark.
const fireColor = (t) => {
  const x = Math.min(0.999, t) * (FIRE_COLORS.length - 1);
  const i = Math.floor(x);
  return tmp.copy(FIRE_COLORS[i]).lerp(FIRE_COLORS[i + 1], x - i);
};

// `play` false keeps it mounted but hidden and waiting, so its shaders and
// textures are ready; it starts from zero each time `play` turns true.
const Explosion = ({ position, delay = 1, play = true }) => {
  const root = useRef();
  const flash = useRef();
  const flashMat = useRef();
  const ring = useRef();
  const ringMat = useRef();
  const ring2 = useRef();
  const ring2Mat = useRef();
  const dome = useRef();
  const domeMat = useRef();
  const light = useRef();
  const sparkMat = useRef();
  const scorchMat = useRef();
  const startedAt = useRef(null);

  const blob = useMemo(makeBlob, []);

  // Puffs of fire and smoke: sprites that each have their own movement.
  const puffs = useMemo(() => {
    const group = new Group();
    const list = [];
    const add = (fire, stem = false, rising = false) => {
      const material = new SpriteMaterial({
        map: blob,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        blending: fire ? AdditiveBlending : undefined,
        color: fire ? "#ffffff" : "#2b2623",
      });
      const sprite = new Sprite(material);
      sprite.visible = false;
      group.add(sprite);
      const angle = Math.random() * Math.PI * 2;
      const lift = fire ? rand(0.3, 1) : rand(0.1, 0.8);
      const speed = stem || rising ? rand(0.2, 2) : fire ? rand(2, 9) : rand(1, 5);
      list.push({
        fire,
        sprite,
        material,
        start: stem ? rand(0.3, 1.8) : rising ? rand(0.1, 0.9) : fire ? rand(0, 0.5) : rand(0.2, 2.2),
        life: stem ? rand(5, 9) : rising ? rand(1.6, 3.2) : fire ? rand(1.2, 2.8) : rand(4, 8),
        grow: stem ? rand(8, 16) : rising ? rand(6, 11) : fire ? rand(7, 14) : rand(14, 28),
        vx: Math.cos(angle) * speed * (1 - lift * 0.5),
        vz: Math.sin(angle) * speed * (1 - lift * 0.5),
        vy: stem ? rand(5, 11) : rising ? rand(9, 20) : fire ? rand(1, 8) : rand(1.5, 4.5),
        spin: rand(-1, 1),
      });
    };
    for (let i = 0; i < FIRE; i++) add(true);
    for (let i = 0; i < RISING; i++) add(true, false, true);
    for (let i = 0; i < SMOKE; i++) add(false);
    for (let i = 0; i < STEM; i++) add(false, true);
    return { group, list };
  }, [blob]);

  // Sparks: small glowing points thrown out and pulled down by gravity.
  const sparks = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(SPARKS * 3), 3));
    const velocity = new Float32Array(SPARKS * 3);
    for (let i = 0; i < SPARKS; i++) {
      const u = Math.random() * 2 - 1;
      const phi = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const speed = rand(8, 34);
      velocity[i * 3] = r * Math.cos(phi) * speed;
      velocity[i * 3 + 1] = Math.abs(u) * speed + 4;
      velocity[i * 3 + 2] = r * Math.sin(phi) * speed;
    }
    return { geometry, velocity };
  }, []);

  // Chunks of the bomb: dark boxes thrown out, tumbling, that land and stay.
  const debris = useMemo(() => {
    const group = new Group();
    const list = [];
    const palette = ["#2a2d33", "#3b3f46", "#b6bcc6", "#8a1c10", "#c9a227"];
    const geometry = new BoxGeometry(1, 1, 1);
    for (let i = 0; i < DEBRIS; i++) {
      const material = new MeshStandardMaterial({
        color: palette[Math.floor(Math.random() * palette.length)],
        roughness: 0.7,
        metalness: 0.3,
      });
      const mesh = new Mesh(geometry, material);
      mesh.scale.set(rand(0.12, 0.5), rand(0.06, 0.25), rand(0.12, 0.5));
      mesh.visible = false;
      group.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const speed = rand(3, 13);
      list.push({
        mesh,
        material,
        vx: Math.cos(angle) * speed,
        vz: Math.sin(angle) * speed,
        vy: rand(7, 20),
        axis: new Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(),
        spin: rand(3, 12),
        floor: mesh.scale.y / 2,
      });
    }
    return { group, list, geometry };
  }, []);

  useEffect(
    () => () => {
      debris.geometry.dispose();
      debris.list.forEach((d) => d.material.dispose());
    },
    [debris],
  );

  useEffect(
    () => () => {
      blob.dispose();
      sparks.geometry.dispose();
      puffs.list.forEach((p) => p.material.dispose());
    },
    [blob, sparks, puffs],
  );

  // Everything is worked out from the time since the explosion started, so it
  // plays at the same speed whatever the frame rate.
  const { gl } = useThree();
  // Upload the soft blob to the graphics card now, not at the first puff.
  useEffect(() => {
    gl.initTexture(blob);
  }, [gl, blob]);

  useFrame(({ clock }) => {
    if (!play) {
      if (startedAt.current !== null) {
        // Put everything back, ready for the next time.
        startedAt.current = null;
        for (const p of puffs.list) p.sprite.visible = false;
        for (const d of debris.list) d.mesh.visible = false;
        flashMat.current.opacity = 0;
        ringMat.current.opacity = 0;
        ring2Mat.current.opacity = 0;
        domeMat.current.opacity = 0;
        scorchMat.current.opacity = 0;
        sparkMat.current.opacity = 0;
        light.current.intensity = 0;
      }
      root.current.visible = false;
      return;
    }
    root.current.visible = true;
    if (startedAt.current === null) startedAt.current = clock.elapsedTime;
    const t = clock.elapsedTime - startedAt.current - delay;
    if (t < 0) return;

    // Flash: a white burst that is gone in half a second.
    const f = Math.min(1, t / 0.5);
    flash.current.scale.setScalar((3 + f * 14) * SIZE);
    flashMat.current.opacity = (1 - f) * (1 - f);
    // Two pops of light, the second one bigger, then it dies down.
    const pop2 = Math.max(0, 1 - Math.abs(t - 0.3) / 0.35);
    light.current.intensity = 14000 * Math.max(0, 1 - t / 2.4) + 20000 * pop2;

    // Shockwave: a ring racing out over the ground.
    const w = Math.min(1, t / 1.8);
    ring.current.scale.setScalar((2 + w * 38) * SIZE);
    ringMat.current.opacity = 0.8 * (1 - w) * (1 - w);

    // Scorch mark: the ground stays burnt.
    scorchMat.current.opacity = 0.65 * Math.min(1, t / 1.2);

    // Debris: thrown up, tumbling, then it lies where it fell.
    const q = new Quaternion();
    for (const d of debris.list) {
      const lands = (d.vy + Math.sqrt(d.vy * d.vy)) / 9; // time back at the ground
      const tt = Math.min(t, lands);
      d.mesh.visible = true;
      d.mesh.position.set(
        d.vx * tt * SIZE,
        Math.max(d.floor, (d.vy * tt - 4.5 * tt * tt) * SIZE + d.floor),
        d.vz * tt * SIZE,
      );
      d.mesh.setRotationFromQuaternion(q.setFromAxisAngle(d.axis, d.spin * tt));
    }

    // A second, slower ring, and a dome of shock racing out through the air.
    const w2 = MathUtils.clamp((t - 0.25) / 2.4, 0, 1);
    ring2.current.scale.setScalar((2 + w2 * 60) * SIZE);
    ring2Mat.current.opacity = 0.5 * (1 - w2) * (1 - w2);
    const d = Math.min(1, t / 1.1);
    dome.current.scale.setScalar((1 + d * 34) * SIZE);
    domeMat.current.opacity = 0.35 * (1 - d) * (1 - d);

    // Fire and smoke puffs.
    for (const p of puffs.list) {
      const life = (t - p.start) / p.life;
      if (life < 0 || life > 1) {
        p.sprite.visible = false;
        continue;
      }
      p.sprite.visible = true;
      const dtp = t - p.start;
      const drag = p.fire ? 1 / (1 + dtp * 1.2) : 1 / (1 + dtp * 0.5);
      p.sprite.position.set(p.vx * dtp * drag, p.vy * dtp * drag, p.vz * dtp * drag).multiplyScalar(SIZE);
      p.sprite.scale.setScalar((2 + p.grow * Math.sqrt(life)) * SIZE);
      p.material.rotation = p.spin * dtp;
      if (p.fire) {
        p.material.color.copy(fireColor(life));
        p.material.opacity = Math.min(1, life * 8) * (1 - life) * 0.95;
      } else {
        p.material.opacity = Math.min(1, life * 5) * (1 - life) * 0.6;
      }
    }

    // Sparks: thrown out, then pulled down by gravity.
    const pos = sparks.geometry.attributes.position.array;
    const v = sparks.velocity;
    for (let i = 0; i < SPARKS; i++) {
      pos[i * 3] = v[i * 3] * t * SIZE;
      pos[i * 3 + 1] = (v[i * 3 + 1] * t - 4.5 * t * t) * SIZE;
      pos[i * 3 + 2] = v[i * 3 + 2] * t * SIZE;
    }
    sparks.geometry.attributes.position.needsUpdate = true;
    sparkMat.current.opacity = MathUtils.clamp(1 - (t - 0.5) / 2.5, 0, 1);
  });

  return (
    <group ref={root} position={position}>
      <primitive object={puffs.group} />
      <primitive object={debris.group} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.04}>
        <circleGeometry args={[9 * SIZE, 48]} />
        <meshBasicMaterial ref={scorchMat} color="#000000" map={blob} transparent opacity={0} depthWrite={false} />
      </mesh>
      <points geometry={sparks.geometry} frustumCulled={false}>
        <pointsMaterial
          ref={sparkMat}
          color="#ffb454"
          size={0.7}
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
      <mesh ref={flash}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial
          ref={flashMat}
          color="#fff2cf"
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={dome}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshBasicMaterial
          ref={domeMat}
          color="#ffd9a0"
          transparent
          opacity={0}
          depthWrite={false}
          side={BackSide}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring2} rotation-x={-Math.PI / 2} position-y={0.12}>
        <ringGeometry args={[0.9, 1, 64]} />
        <meshBasicMaterial
          ref={ring2Mat}
          color="#ff9a4a"
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.1}>
        <ringGeometry args={[0.85, 1, 64]} />
        <meshBasicMaterial
          ref={ringMat}
          color="#ffe2b0"
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <pointLight ref={light} color="#ffa24a" intensity={0} distance={160} />
    </group>
  );
};

export default Explosion;
