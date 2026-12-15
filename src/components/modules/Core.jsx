import glbModule from "./glbModule";

// The core module: a Tinkercad .obj + .mtl export (89.9 wide, footprint
// centred, bottom at 0, 52 tall). Its colours come from the .mtl file.
export default glbModule({
  url: "/models/modules/core_module.obj",
  mtl: "/models/modules/core_module.mtl",
  height: 52,
  width: 89.9,
  origin: [0, 0, 0],
  rotation: [0, 0, 0],
});
