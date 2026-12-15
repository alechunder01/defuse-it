import { useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Euler, Group, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

// Makes a 3D module from one of the .glb files in public/models/modules.
//
// Those files (from Tinkercad) are 80 x 80 units wide and are already stood
// upright by a matrix on their root node, so up is y, the footprint is centred
// at x 0, z 2, and the bottom is on y 1. Each is drawn in "cell units": one
// grid cell is 1 wide and the module fills FOOT of it. BombModel scales it to
// the real cell size.
//   url       the file, e.g. "/models/modules/battery.obj" (or a .glb)
//   height    how tall the model is in file units (its top minus 1)
//   mtl       for an .obj export: the .mtl file with its colours, e.g.
//             "/models/modules/battery.mtl" (url is then the .obj). An .obj is
//             z up, so it is stood upright here.
//   width     how wide the file is (default 80)
//   origin    where the footprint's centre and bottom sit in the file, as the
//             offset that moves them to the origin (default [0, -1, -2])
//   rotation  degrees [x, y, z] around the table's axes (x right, y up,
//             z towards the camera)
const FOOT = 0.9;
const FILE_WIDTH = 80;

// The model from a .glb file.
const useGltfModel = (url) => {
  const { scene } = useGLTF(url);
  return useMemo(() => scene.clone(), [scene]);
};

// The model from an .obj + .mtl pair (Tinkercad's "OBJ" export). The colours
// come from the .mtl; the materials are made like the glb ones.
// Loaded once and kept, so the loading screen can have them ready before the
// first module is drawn (a model that is still loading suspends the scene).
const objFiles = new Map();
const loadObj = (url, mtl) => {
  let entry = objFiles.get(url);
  if (!entry) {
    entry = {};
    entry.promise = new MTLLoader()
      .loadAsync(mtl)
      .then((materials) => {
        materials.preload();
        return new OBJLoader().setMaterials(materials).loadAsync(url);
      })
      .then(
        (obj) => void (entry.value = obj),
        (error) => void (entry.error = error),
      );
    objFiles.set(url, entry);
  }
  return entry;
};

const useObjModel = (url, mtl) => {
  const entry = loadObj(url, mtl);
  if (entry.error) throw entry.error;
  if (!entry.value) throw entry.promise;
  const obj = entry.value;
  return useMemo(() => {
    const copy = obj.clone();
    copy.traverse((o) => {
      if (!o.isMesh) return;
      o.material = [].concat(o.material).map(
        (m) => new MeshStandardMaterial({ color: m.color, roughness: 0.85, metalness: 0.05 }),
      );
      if (o.material.length === 1) o.material = o.material[0];
    });
    copy.rotation.x = -Math.PI / 2; // z up -> y up
    const holder = new Group();
    holder.add(copy);
    return holder;
  }, [obj]);
};

const glbModule = ({
  url,
  mtl,
  height,
  width = FILE_WIDTH,
  origin = [0, -1, -2],
  rotation = [0, 0, 0],
}) => {
  const useModel = mtl ? useObjModel : useGltfModel;
  const top = (height / width) * FOOT;
  const half = FOOT / 2;
  const corners = [-half, half].flatMap((x) =>
    [0, top].flatMap((y) => [-half, half].map((z) => new Vector3(x, y, z))),
  );
  const baked = new Quaternion().setFromEuler(
    new Euler(...rotation.map((d) => (d * Math.PI) / 180), "XYZ"),
  );
  // Raise or lower the module so it stands on the table after turning.
  const lift = -Math.min(...corners.map((c) => c.clone().applyQuaternion(baked).y));

  const Module = () => {
    const model = useModel(url, mtl);

    useLayoutEffect(() => {
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
    }, [model]);

    return (
      <group quaternion={baked} position-y={lift}>
        {/* Scale the file's units to the footprint. */}
        <group scale={FOOT / width}>
          {/* Centre the footprint on the origin, bottom on the table. */}
          <primitive object={model} position={origin} />
        </group>
      </group>
    );
  };

  // Height of the tallest part: the label floats above it.
  Module.top = top;
  // Starts loading the model; resolves when it is ready (used by BombLoading).
  Module.load = () =>
    mtl ? loadObj(url, mtl).promise : fetch(url).then((res) => res.arrayBuffer());
  if (!mtl) useGLTF.preload(url);
  return Module;
};

export default glbModule;
