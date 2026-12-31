// Orbit shares one pose clock across the line drawing and the physical model.
// All channels are functions of time so dragging the playhead is reversible.
const { sin, cos, PI, sqrt } = Math;
const tau = PI * 2;
const deg = 180 / PI;
function pose(time, action) {
  const t = Math.max(0, Math.min(6, time));
  const ease = (start, end) => {
    const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
    return x * x * (3 - 2 * x);
  };
  const hold = (a, b, c, d) => ease(a, b) - ease(c, d);
  const blink = (at, width = 0.12) => hold(at - width, at, at + 0.035, at + width + 0.055);
  const active = hold(0, 0.6, 5.12, 6);
  let u, lift, roll, yaw, pitch, left, right, look, rise, opening, pulse;
  let smile = 0;
  if (action === "joy") {
    // Tuck in, spring upward, then greet the viewer in two buoyant beats.
    const tuck = hold(0.05, 0.46, 0.49, 0.79);
    const jump = hold(0.46, 1.08, 1.35, 2.1);
    const hop = hold(2.06, 2.73, 2.95, 3.8);
    const wave = hold(3.75, 4.23, 4.91, 5.6);
    const flutter = sin(tau * (t - 0.72) * 1.95);
    u = ease(0.38, 2.46) + ease(2.46, 5.65);
    lift = 0.168 * jump + 0.132 * hop + 0.064 * wave;
    roll = -0.102 * jump + 0.124 * hop - 0.095 * wave;
    yaw = 0.1 * jump - 0.12 * hop + 0.09 * wave;
    pitch = 0.12 * tuck - 0.084 * (jump + hop);
    const sweep = -0.25 * tuck + (jump + hop) * (1.37 + 0.29 * flutter);
    left = sweep + 0.24 * wave;
    right = sweep + wave * (1.64 + 0.35 * sin(tau * (t - 4.1) * 2.1));
    look = 0.014 * wave;
    rise = 0.025 * (jump + hop);
    smile = hold(0.58, 1.02, 1.57, 2.02) + hold(2.2, 2.59, 3.23, 3.67);
    opening = (1 - 0.93 * blink(0.41, 0.14) - 0.93 * blink(4.99)) * (1 - 0.42 * smile);
    pulse = (jump + hop) * (0.78 + 0.18 * flutter) + 0.72 * wave;
  } else if (action === "thinking") {
    // Follow two scans, narrow the aperture, then signal a small discovery.
    const drift = hold(0.18, 1.18, 3.6, 4.36);
    const focus = hold(0.98, 1.71, 3.68, 4.12);
    const found = hold(3.91, 4.42, 4.94, 5.72);
    u = ease(0.04, 2.36) + ease(2.36, 5.18);
    lift = drift * (0.068 + 0.02 * sin(PI * t)) + 0.107 * found;
    roll = 0.133 * drift - 0.072 * found;
    yaw = -0.12 * drift + 0.088 * found;
    pitch = -0.087 * drift + 0.117 * hold(4.45, 4.76, 4.84, 5.24);
    left = -0.24 * drift + 0.31 * found;
    right = 0.32 * drift + 0.92 * found;
    look = -0.063 * drift + 0.051 * focus * sin(tau * u) + 0.038 * found;
    rise = 0.062 * drift + 0.043 * found;
    opening =
      (1 - 0.94 * blink(0.52, 0.22) - 0.93 * blink(3.84, 0.17)) * (1 - 0.52 * focus + 0.11 * found);
    pulse = drift * (0.49 - 0.42 * cos(PI * t * 2.35)) + 0.86 * found;
  } else {
    // The eyes notice the satellite first, then the body leans in to follow.
    const notice = hold(0.08, 0.73, 1.28, 2.41);
    const lean = hold(1.45, 2.47, 3.16, 4.21);
    const peek = hold(3.67, 4.23, 4.94, 5.76);
    u = 0.09 * ease(0.08, 0.86) + 0.39 * ease(1.1, 2.64) + 0.52 * ease(3.02, 5.54);
    lift = 0.054 * notice + 0.113 * lean + 0.105 * peek;
    roll = -0.178 * notice + 0.198 * lean - 0.085 * peek;
    yaw = 0.209 * notice - 0.168 * lean + 0.155 * peek;
    pitch = 0.048 * notice + 0.071 * lean - 0.08 * peek;
    left = 0.106 * notice + 0.97 * lean + 0.19 * peek;
    right = 0.96 * notice + 0.134 * lean + 0.45 * peek;
    look = 0.077 * hold(0, 0.37, 1.29, 1.99) - 0.075 * hold(1.3, 1.99, 3.18, 3.99) + 0.058 * peek;
    rise = -0.036 * hold(0.91, 1.54, 1.85, 2.46) + 0.053 * peek;
    opening =
      (1 - 0.94 * blink(1.06) - 0.95 * blink(3.37, 0.136) - 0.93 * blink(5.33)) *
      (1 + 0.1 * notice + 0.126 * lean);
    pulse = 0.68 * notice + 0.81 * lean + 0.39 * peek;
  }
  return {
    u: u % 1,
    lift,
    roll,
    yaw,
    pitch,
    left,
    right,
    look,
    rise,
    opening,
    pulse,
    smile,
    bob: lift + 0.013 * sin(tau * t * 0.68) * active,
  };
}

// The original SVG ring is a pair of cubic segments. Follow their actual
// control points, swapping the visible sun behind the silhouette at the ends.
function satellite(u) {
  const back = u >= 0.5;
  const t = back ? u * 2 - 1 : u * 2;
  const b = 1 - t;
  const mix = (a, c, d, e) => b * b * b * a + 3 * b * b * t * c + 3 * b * t * t * d + t * t * t * e;
  return back
    ? [mix(55, 18, 415, 453), mix(382, 323, 149, 266)]
    : [mix(453, 463, 85, 55), mix(266, 355, 477, 382)];
}

function drawing(svg) {
  const q = (key) => svg.querySelector("[data-" + key + "]");
  const hover = q("hover"),
    body = q("body"),
    boots = q("boots"),
    left = q("left"),
    right = q("right");
  const eyes = q("eyes"),
    smile = q("smile"),
    pulse = q("pulse"),
    near = q("near"),
    far = q("far");
  const transform = (el, s) => el.setAttribute("transform", s);
  return (p) => {
    const [x, y] = satellite(p.u);
    const sun = p.u >= 0.5 ? far : near;
    for (const node of [near, far]) {
      node.setAttribute("visibility", sun === node ? "visible" : "hidden");
      node.setAttribute("cx", x);
      node.setAttribute("cy", y);
    }
    transform(hover, "translate(0 " + -145 * p.bob + ")");
    transform(body, "rotate(" + -deg * p.roll + " 256 277)");
    transform(boots, "rotate(" + -deg * p.roll * 0.17 + " 256 420)");
    transform(left, "rotate(" + deg * p.left + " 118 273)");
    transform(right, "rotate(" + -deg * p.right + " 379 301)");
    transform(
      eyes,
      "translate(" +
        145 * (p.look + 0.76 * p.yaw) +
        " " +
        (249 + 145 * (p.pitch - p.rise)) +
        ") scale(1 " +
        p.opening * (1 - 0.95 * p.smile) +
        ") translate(0 -249)",
    );
    eyes.setAttribute("opacity", 1 - p.smile);
    transform(
      smile,
      "translate(" + 145 * (p.look + 0.76 * p.yaw) + " " + 145 * (p.pitch - p.rise) + ")",
    );
    smile.setAttribute("opacity", p.smile);
    transform(
      pulse,
      "translate(216 348) scale(" +
        (1 + 0.55 * p.pulse) +
        " " +
        (1 + 0.36 * p.pulse) +
        ") translate(-216 -348)",
    );
  };
}

// Warp the eye inlays along the same curved glass as the underlying visor.
// This keeps glances, blinks and crescents seated even in profile.
function inlay(mesh) {
  const geometry = mesh.geometry,
    pos = geometry.attributes.position;
  const base = pos.array.slice();
  const centre = Math.sign(base[0]) * 0.352;
  const z = (x, y) => {
    const a = sqrt(1 - (x / 0.865) ** 2);
    const b = (y - 1.646 - x * 0.063) / (0.499 * a ** 0.79);
    return (
      0.935 - 0.41 * x * x - 0.305 * (y - 1.415) ** 2 + 0.104 * a * sqrt(Math.max(0, 1 - b * b))
    );
  };
  const depth = base.slice();
  for (let i = 0; i < base.length; i += 3) depth[i] = base[i + 2] - z(base[i], base[i + 1]);
  return (p) => {
    for (let i = 0; i < base.length; i += 3) {
      const offset = base[i] - centre;
      const x = base[i] + p.look + 0.53 * p.smile * offset;
      const y =
        1.646 +
        0.063 * x +
        p.rise +
        (base[i + 1] - 1.646 - 0.063 * base[i]) * p.opening * (1 - 0.66 * p.smile) +
        p.smile * (0.054 - 0.1 * (offset / 0.088) ** 2);
      pos.array[i] = x;
      pos.array[i + 1] = y;
      pos.array[i + 2] = z(x, y) + depth[i];
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    mesh.material.emissiveIntensity = 0.62 + 0.52 * p.pulse;
  };
}
function physical(T, root) {
  const nodes = [...root.children];
  const get = (name) => nodes.find((o) => o.name === name);
  const joint = (parent, x, y, z, parts) => {
    const anchor = new T.Group();
    anchor.position.set(x, y, z);
    parent.add(anchor);
    for (const child of parts) {
      child.position.sub(anchor.position);
      anchor.add(child);
    }
    return anchor;
  };
  const boot = joint(
    root,
    0,
    0.26,
    0,
    nodes.filter((o) => o.name === "Foot"),
  );
  const arms = nodes
    .filter((o) => o.name === "Flipper")
    .map((o) => joint(root, 0.943 * Math.sign(o.position.x), 1.34, 0.025, [o]));
  const head = joint(root, 0, 1.4, 0, [
    get("Twin summit"),
    get("Bezel"),
    get("Observatory glass"),
    get("Mint pulse"),
    ...nodes.filter((o) => o.name === "Starlight"),
    ...arms,
  ]);
  const eyes = nodes.filter((o) => o.name === "Starlight").map(inlay);
  const ring = get("Sundial"),
    sun = get("Satellite"),
    led = get("Mint pulse");
  return (p) => {
    root.position.y = p.bob;
    head.rotation.set(p.pitch, p.yaw, p.roll, "ZXY");
    boot.rotation.z = p.roll * 0.17;
    arms[0].rotation.z = -p.left;
    arms[1].rotation.z = p.right;
    for (const eye of eyes) eye(p);
    led.scale.set(0.073 * (1 + p.pulse * 0.55), 0.035 * (1 + p.pulse * 0.36), 0.021);
    led.material.emissiveIntensity = 0.21 + 0.9 * p.pulse;
    const theta = tau * p.u - 0.12;
    sun.position
      .set(1.475 * cos(theta), 1.475 * sin(theta), 0)
      .applyEuler(ring.rotation)
      .add(ring.position);
  };
}
export function rig(T, model, svg) {
  const flat = drawing(svg);
  const solid = model && physical(T, model);
  return (time, action) => {
    const p = pose(time, action);
    flat(p);
    if (solid) solid(p);
  };
}
