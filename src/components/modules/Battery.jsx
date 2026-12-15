import glbModule from "./glbModule";

// The battery module: a Tinkercad .obj + .mtl export (89.8 wide, footprint
// centred, bottom at 0, 45 tall). Its colours come from the .mtl file.
export default glbModule({
  url: "/models/modules/battery.obj",
  mtl: "/models/modules/battery.mtl",
  height: 45,
  width: 89.8,
  origin: [0, 0, 0],
  rotation: [0, 0, 0],
});
