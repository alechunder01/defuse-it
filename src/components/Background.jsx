import { useLayoutEffect } from "react";
import { useGLTF } from "@react-three/drei";

const Background = () => {
  const { scene } = useGLTF("/models/scene.glb");

  // Every mesh casts and receives shadows.
  useLayoutEffect(() => {
    scene.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }, [scene]);

  return <primitive object={scene} />;
};

useGLTF.preload("/models/scene.glb");

export default Background;
