import glbModule from "./glbModule";

// Simon Says: a Tinkercad .obj + .mtl export (about 90 wide, footprint
// centred, bottom at 0, 49.5 tall). Its colours come from the .mtl file.
export default glbModule({
  url: "/models/modules/simonsays.obj",
  mtl: "/models/modules/simonsays.mtl",
  height: 49.5,
  width: 89.9,
  origin: [0, 0, 0],
  rotation: [0, 0, 0],
});
