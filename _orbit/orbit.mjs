// Orbit • A living observatory. Dimensions are in units of one third of its height.
export function model(T) {
  const group = new T.Group();
  group.name = "Orbit";
  const pi = Math.PI;
  const { sin, cos, sqrt, exp, abs } = Math;
  const ceramic = new T.MeshStandardMaterial({ color: 0xf6ecdb, roughness: 0.48 });
  const shellShade = new T.MeshStandardMaterial({ color: 0xe9d8bd, roughness: 0.45 });
  const indigo = new T.MeshStandardMaterial({ color: 0x182b3d, roughness: 0.55 });
  const rubber = new T.MeshStandardMaterial({ color: 0x384959, roughness: 0.52 });
  const glass = new T.MeshStandardMaterial({ color: 0x11283a, roughness: 0.32, metalness: 0.18 });
  const copper = new T.MeshStandardMaterial({ color: 0xc66035, metalness: 0.18, roughness: 0.35 });
  const coral = new T.MeshStandardMaterial({
    color: 0xff884e,
    roughness: 0.53,
    emissive: 0xff773f,
    emissiveIntensity: 0.23,
  });
  const light = new T.MeshStandardMaterial({
    color: 0xffb68a,
    emissive: 0xffb68a,
    emissiveIntensity: 0.62,
    roughness: 0.32,
  });
  const mint = new T.MeshStandardMaterial({
    color: 0x76d6bc,
    emissive: 0x76d6bc,
    emissiveIntensity: 0.21,
    roughness: 0.41,
  });
  function add(name, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.name = name;
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  }
  const sphere = new T.SphereGeometry(1, 22, 16);
  function pebble(name, mat, x, y, z, w, h, d, angle = 0) {
    const m = add(name, sphere, mat, x, y, z);
    m.scale.set(w, h, d);
    m.rotation.z = angle;
    return m;
  }
  // Loft a watertight surface from cross-sections parallel to the yz plane.
  function loft(n, m, point) {
    const geometry = new T.BufferGeometry(),
      vertices = [],
      triangles = [];
    for (let i = 0; i <= n; i++) {
      const t = pi * (i / n - 0.5);
      for (let j = 0; j < m; j++) {
        vertices.push(...point(t, (2 * pi * j) / m));
        if (i < n) {
          const a = i * m + j,
            b = i * m + ((j + 1) % m);
          triangles.push(a, a + m, b, b, a + m, b + m);
        }
      }
    }
    geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    return geometry;
  }
  // Alpine ceramic, the two crests have distinct heights and profiles.
  const body = loft(76, 48, (t, u) => {
    const x = 1.09 * sin(t),
      bend = cos(t);
    const b = sin(u);
    const crown =
      1.21 * bend ** 0.84 +
      0.5327 * exp(-(((x + 0.448) / 0.32) ** 2)) +
      0.28 * exp(-(((x - 0.47) / 0.242) ** 2));
    return [
      x,
      1.34 + (b < 0 ? 1.06 * bend ** 0.76 * b : 1.04 * bend * b + (crown - 1.04 * bend) * b ** 4),
      0.892 * bend ** 0.91 * cos(u),
    ];
  });
  add("Twin summit", body, ceramic);
  for (const side of [-1, 1]) {
    pebble("Foot", indigo, side * 0.463, 0.245109, 0.073, 0.291, 0.244, 0.413, side * 0.15);
    pebble("Flipper", shellShade, side * 1.04, 1.146, 0.025, 0.184, 0.354, 0.287, side * 0.463);
  }
  const z = (x, y) => 0.975 - 0.41 * x * x - 0.305 * (y - 1.415) ** 2;
  function visor(name, mat, w, h, d, offset) {
    const geo = loft(56, 32, (t, u) => {
      const x = w * sin(t);
      const y = 1.646 + h * sin(u) * cos(t) ** 0.79 + x * 0.063;
      return [x, y, z(x, y) + offset + d * cos(t) * cos(u)];
    });
    add(name, geo, mat);
  }
  visor("Bezel", rubber, 0.88, 0.515, 0.058, -0.026);
  visor("Observatory glass", glass, 0.865, 0.499, 0.104, -0.04);
  for (const side of [-1, 1]) {
    const inlay = loft(20, 16, (t, u) => {
      const x = side * 0.352 + 0.088 * sin(t);
      const y = 1.646 + x * 0.063 + 0.188 * sin(u) * cos(t) ** 0.76;
      const arc = sqrt(1 - (x / 0.865) ** 2);
      const b = (y - 1.646 - x * 0.063) / (0.499 * arc ** 0.79);
      const depth = z(x, y) - 0.04 + 0.104 * arc * sqrt(1 - b * b);
      return [x, y, depth - 0.001 + 0.018 * cos(t) * cos(u)];
    });
    add("Starlight", inlay, light);
  }
  const spot = pebble("Mint pulse", mint, 0.006, 0.996, 0.861, 0.073, 0.035, 0.021, 0.063);
  spot.rotation.x = 0.25;
  // A tilted orbit with one sun, held clear of the lower shell.
  const ring = new T.TorusGeometry(1.475, 0.029, 10, 104);
  const orbit = add("Sundial", ring, copper, 0, 1.034, 0);
  orbit.rotation.order = "ZXY";
  orbit.rotation.z = 0.252;
  orbit.rotation.x = pi / 2 + 0.242;
  const sun = new T.Vector3(1.475 * cos(-0.12), 1.475 * sin(-0.12), 0);
  sun.applyEuler(orbit.rotation).add(orbit.position);
  pebble("Satellite", coral, sun.x, sun.y, sun.z, 0.206, 0.206, 0.206);
  return group;
}
