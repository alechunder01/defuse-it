import glbModule from "./glbModule";

// The wires module: a Tinkercad .obj + .mtl export (about 90 wide, footprint
// centred, bottom at 0, 51 tall). Its colours come from the .mtl file.
export default glbModule({
  url: "/models/modules/wires.obj",
  mtl: "/models/modules/wires.mtl",
  height: 51,
  width: 89.9,
  origin: [0, 0, 0],
  rotation: [0, 0, 0],
});
