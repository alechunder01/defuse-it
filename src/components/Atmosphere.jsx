import { Environment, Lightformer, Sky } from "@react-three/drei";

const HAZE_COLOR = "#b4cfe6";

// The daytime look of the scene: sky, distant haze, sunlight with shadows and
// the soft light that fills them.
const Atmosphere = ({ sunPosition, sunColor }) => (
  <>
    {/* Gradient sky with the sun in the right place, instead of a flat colour. */}
    <Sky sunPosition={sunPosition} turbidity={2.5} rayleigh={2.2} />
    {/* Far objects fade into a pale haze, which gives depth. */}
    <fog attach="fog" args={[HAZE_COLOR, 10, 110]} />

    {/* Cool light from the sky above, warm bounce from the ground below. */}
    <hemisphereLight args={["#b8d4ff", "#8a7a66", 0.5]} />
    <ambientLight intensity={0.15} />

    {/* The sun. Its shadow box only covers the area around the laptop. */}
    <directionalLight
      position={sunPosition}
      color={sunColor}
      intensity={2.2}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-2}
      shadow-camera-right={2}
      shadow-camera-top={2}
      shadow-camera-bottom={-2}
      shadow-camera-near={0.5}
      shadow-camera-far={20}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
    />

    {/* Reflections, built from a few light panels: no network download that
        could fail and blank the whole scene. */}
    <Environment resolution={256} environmentIntensity={0.5}>
      <Lightformer form="rect" intensity={4} position={[0, 5, -5]} scale={[10, 4, 1]} />
      <Lightformer form="rect" intensity={2} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="rect" intensity={2} position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
    </Environment>
  </>
);

export default Atmosphere;
