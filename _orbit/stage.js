import * as T from "three";
export function stage(canvas, make, size = 512) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(size, size, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.77, 1.77, 1.77, -1.77, 0.01, 100);
  camera.position.set(3, 3.4, 10);
  camera.lookAt(0, 1.5, 0);
  const m = make(T);
  scene.add(m);
  const hemi = new T.HemisphereLight(0xfffcf4, 0xe2e1f3, 1.51);
  scene.add(hemi);
  for (const [x, y, z, c, v] of [
    [-5, 8, 5, 0xfff2e4, 2.1],
    [4, 2, 4, 0xddebff, 0.82],
    [2, 4, -3, 0xffe6d4, 2.35],
  ]) {
    const l = new T.DirectionalLight(c, v);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const draw = (angle = 0) => {
    m.rotation.y = angle;
    renderer.render(scene, camera);
  };
  return { renderer, m, draw, scene, camera };
}
