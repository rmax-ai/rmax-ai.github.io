// Draw the stationary layers once per palette. Only the sky and reflections move.
(() => {
  function createScene(canvas, dark, scale) {
    const W = 1440,
      H = 550;
    const layer = () => {
      const l = document.createElement('canvas');
      l.width = W * scale;
      l.height = H * scale;
      return l;
    };
    const page = layer(),
      mountains = layer(),
      trees = layer();
    const ctx = page.getContext('2d');
    if (!ctx) return;
    let c = ctx;
    canvas.width = W * scale;
    canvas.height = H * scale;
    c.scale(scale, scale);
    let seed = 127;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const colors = (night, day) => (dark ? night : day);
    function rect(x, y, w, h, fill) {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
    }
    function path(v, fill, line, weight = 1) {
      c.beginPath();
      c.moveTo(v[0], v[1]);
      for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
      if (fill) {
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      if (line) {
        c.lineWidth = weight;
        c.strokeStyle = line;
        c.stroke();
      }
    }
    function circle(x, y, r, fill, stroke) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = 1;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function grad(a, b, x, y, ...stops) {
      const g = c.createLinearGradient(a, b, x, y);
      stops.forEach((s, i) => {
        g.addColorStop(i / (stops.length - 1), s);
      });
      return g;
    }
    const sx = 996,
      sy = 272;
    rect(
      0,
      0,
      W,
      H,
      dark
        ? grad(0, 0, 0, 385, '#0e1c32', '#273154', '#875376', '#f4966e', '#ffd398')
        : grad(0, 0, 0, 394, '#94c6dc', '#c1dfeb', '#ffebc8', '#ffd2a2', '#fff5d6'),
    );
    const glow = c.createRadialGradient(sx, sy, 45, sx, sy, 435);
    glow.addColorStop(0, colors('#ffc776bb', '#fffed5'));
    glow.addColorStop(0.42, colors('#f577614c', '#fff6dba2'));
    glow.addColorStop(1, '#ffd29a00');
    rect(0, 0, W, H, glow);
    for (let i = 0; i < 42; i++) {
      const x = 470 + rnd() * 1000,
        y = 95 + rnd() * 209,
        l = 17 + rnd() * 169;
      c.globalAlpha = 0.026 + rnd() * 0.082;
      path(
        [
          x,
          y,
          x + l * 0.4,
          y - rnd() * 7,
          x + l * 0.64,
          y - 2,
          x + l,
          y - 4,
          x + l * 0.7,
          y + 1,
          x + l * 0.1,
          y + 2,
        ],
        colors('#ffc49e', '#fffdf7'),
      );
    }
    c.globalAlpha = 1;
    if (dark) {
      for (let i = 0; i < 330; i++) {
        const x = 220 + rnd() * 1220,
          y = rnd() * 247;
        c.globalAlpha = (0.2 + rnd() * 0.8) * (1 - y / 300);
        circle(x, y, 0.33 + rnd() ** 3 * 1.12, '#fff4d8');
      }
      c.globalAlpha = 1;
      for (const [x, y, s] of [
        [748, 138, 4],
        [1194, 90, 4.2],
        [1328, 152, 3],
        [845, 64, 3.8],
        [972, 109, 3.6],
      ]) {
        path(
          [
            x,
            y - s * 1.4,
            x + 0.7,
            y - 0.8,
            x + s,
            y,
            x + 0.7,
            y + 0.8,
            x,
            y + s * 1.4,
            x - 0.7,
            y + 0.8,
            x - s,
            y,
            x - 0.7,
            y - 0.8,
          ],
          '#fff4d8',
        );
      }
    }
    seed = 771;
    const ring = colors('#ffe1bc55', '#fffef8b0');
    circle(sx, sy, 135, undefined, ring);
    c.setLineDash([1.3, 7]);
    circle(sx, sy, 156, undefined, ring);
    c.setLineDash([]);
    for (const a of [-2.57, -1.19, -0.4]) {
      circle(sx + 135 * Math.cos(a), sy + 135 * Math.sin(a), 2.6, colors('#ffe3c3', '#ffffff'));
    }
    c.save();
    circle(sx, sy, 91);
    c.clip();
    rect(
      sx - 91,
      sy - 91,
      182,
      182,
      dark
        ? grad(sx, sy - 91, sx, sy + 80, '#fff0b0', '#ffbd77', '#fc8562')
        : grad(sx, sy - 91, sx, sy + 80, '#fffff6', '#fff8d2', '#ffd69b'),
    );
    for (let i = 0; i < 12; i++)
      rect(sx - 95, sy - 17 + i * 9, 190, 1 + i * 0.36, colors('#d85e5666', '#ffb47566'));
    c.restore();
    c = mountains.getContext('2d');
    if (!c) return;
    c.scale(scale, scale);
    function line(profile, rough) {
      const result = [];
      function split(x, y, u, v) {
        if (u - x < 3) {
          result.push(x, y);
          return;
        }
        const q = (x + u) / 2,
          r = (y + v) / 2 + rough * (rnd() - 0.5) * (u - x) ** 0.76;
        split(x, y, q, r);
        split(q, r, u, v);
      }
      for (let i = 2; i < profile.length; i += 2)
        split(profile[i - 2], profile[i - 1], profile[i], profile[i + 1]);
      return result.concat(profile.slice(-2));
    }
    function ridge(points, fill, rough = 0.64) {
      const p = line(points, rough);
      path([...p, W, H, 0, H], fill);
      return p;
    }
    ridge(
      [
        0, 180, 430, 200, 568, 182, 687, 260, 766, 214, 830, 252, 853, 240, 941, 300, 990, 287, 1030, 294,
        1100, 239, 1121, 255, 1244, 164, 1283, 213, 1350, 161, 1440, 192,
      ],
      colors('#b66f79', '#d1b0a1'),
    );
    ridge(
      [
        0, 191, 533, 201, 620, 245, 731, 161, 818, 244, 843, 234, 932, 307, 976, 317, 1007, 306, 1053, 317,
        1176, 235, 1212, 246, 1329, 149, 1374, 182, 1440, 115,
      ],
      colors('#795577', '#93abba'),
    );
    const ice = colors('#ffc09d99', '#fff7dde0');
    path([731, 161, 818, 244, 790, 228, 781, 232, 744, 187, 749, 205, 724, 178, 698, 197], ice);
    path([1329, 149, 1256, 212, 1285, 197, 1290, 198, 1323, 170, 1340, 182, 1338, 174, 1361, 186], ice);
    ridge(
      [
        0, 207, 474, 158, 593, 222, 647, 207, 721, 270, 790, 222, 866, 295, 892, 289, 984, 345, 1053, 333,
        1154, 258, 1235, 281, 1314, 194, 1362, 222, 1440, 161,
      ],
      colors('#4a4369', '#7294a8'),
      0.55,
    );
    path(
      [790, 222, 865, 295, 852, 288, 827, 271, 824, 275, 805, 246, 811, 260, 787, 235, 765, 251],
      colors('#986783', '#fce2c6'),
    );
    path([790, 224, 781, 261, 726, 301, 749, 275, 737, 276], colors('#393b61', '#517993'));
    ridge(
      [
        0, 188, 410, 177, 500, 219, 610, 175, 737, 291, 786, 280, 931, 353, 1011, 370, 1097, 317, 1210, 267,
        1250, 297, 1380, 206, 1440, 240,
      ],
      colors('#33365a', '#497489'),
    );
    ridge(
      [
        0, 248, 450, 250, 630, 275, 715, 334, 782, 331, 885, 372, 958, 386, 1024, 383, 1116, 342, 1320, 310,
        1440, 210,
      ],
      colors('#282e4c', '#386578'),
      0.34,
    );
    rect(
      0,
      386,
      W,
      H - 386,
      grad(
        0,
        386,
        0,
        509,
        colors('#e99b86', '#f6d5aa'),
        colors('#40375b', '#8fb7be'),
        colors('#19263d', '#6c9ea8'),
      ),
    );
    const glitter = Array.from({ length: 760 }, () => {
      const y = 386 + rnd() * 114,
        x = sx + (rnd() + rnd() - 1) * (68 + (y - 386) * 1.66);
      return {
        x,
        y,
        w: 2 + rnd() * (4 + (y - 385) * 0.25),
        h: rnd() + 0.3,
        ph: rnd() * 6.283,
        f: 2 + Math.floor(rnd() * 3),
      };
    });
    c = trees.getContext('2d');
    if (!c) return;
    c.scale(scale, scale);
    function fir(x, y, h, color) {
      const w = 0.155 * h;
      rect(x - h * 0.014, y - h * 0.85, h * 0.028, h * 0.9, color);
      for (let i = 0; i < 7; i++) {
        const tip = y - h + h * i * 0.111,
          b = tip + h * (0.25 + rnd() * 0.06),
          broad = w * (0.31 + i * 0.107);
        path(
          [
            x,
            tip,
            x - broad,
            b,
            x - broad * 0.42,
            b - h * 0.026,
            x,
            b + h * 0.025,
            x + broad * 0.49,
            b - h * 0.04,
            x + broad,
            b + h * 0.014,
          ],
          color,
        );
      }
    }
    function grove(profile, color, height) {
      const p = ridge(profile, color, 0.25);
      for (let i = 0; i < p.length; i += 2)
        if (rnd() > 0.3) fir(p[i], p[i + 1], height * (0.18 + rnd() * 0.82), color);
    }
    grove(
      [0, 185, 470, 261, 625, 300, 764, 357, 816, 358, 881, 394, 930, 402, 1440, 579],
      colors('#1c2943', '#264f65'),
      14,
    );
    grove(
      [0, 341, 455, 317, 618, 354, 738, 410, 802, 422, 867, 451, 1440, 600],
      colors('#101b2c', '#204456'),
      22,
    );
    grove(
      [0, 580, 912, 499, 1002, 465, 1080, 415, 1142, 380, 1188, 372, 1285, 307, 1334, 315, 1440, 250],
      colors('#101a2b', '#244659'),
      20,
    );
    const shadow = colors('#111b2c', '#294857'),
      bright = colors('#f5a675', '#ffe3ae');
    const face = colors('#493a4e', '#c98e71');
    const dome = colors('#22263e', '#416072');
    const front = colors('#182138', '#355365');
    rect(1127, 299, 149, 70, shadow);
    rect(1137, 307, 58, 50, face);
    path([1114, 307, 1136, 288, 1204, 288, 1216, 307], front);
    path([1114, 307, 1136, 287, 1176, 287], undefined, bright, 2);
    for (let j = 0; j < 5; j++) rect(1143 + j * 10, 316, 5, 11, bright);
    const ox = 1221,
      oy = 263,
      r = 58;
    rect(ox - r, oy, 116, 79, grad(ox - r, 0, ox + r, 0, face, front, shadow));
    for (let i = 0; i < 10; i++) {
      const x = ox - r + 6 + i * 10.8;
      rect(x, oy + 11, 6, 13, i % 4 !== 2 ? bright : shadow);
      rect(x, oy + 35, 5, 10, shadow);
    }
    c.save();
    rect(ox - r - 6, oy - 5, 128, 9, shadow);
    c.beginPath();
    c.arc(ox, oy - 5, r, Math.PI, 2 * Math.PI);
    c.fillStyle = grad(
      ox - r,
      oy,
      ox + r,
      oy,
      colors('#ffb281', '#ffedcd'),
      colors('#996375', '#e7ae89'),
      dome,
      shadow,
    );
    c.fill();
    c.clip();
    for (let i = -1; i <= 1; i += 0.25) {
      c.beginPath();
      c.moveTo(ox, oy - r - 5);
      c.bezierCurveTo(ox + i * r * 0.57, oy - r - 4, ox + i * r, oy - r * 0.66, ox + i * r, oy);
      c.lineWidth = 1.6;
      c.strokeStyle = shadow;
      c.stroke();
    }
    path([ox - 17, oy - r - 6, ox - 1, oy - r - 6, ox - 17, oy, ox - 52, oy], shadow);
    c.restore();
    path([1179, 238, 1128, 201, 1138, 187, 1203, 223], shadow);
    path([1123, 204, 1138, 181, 1145, 186, 1130, 209], shadow);
    path([1134, 192, 1139, 186, 1143, 189, 1139, 195], bright);
    rect(1157, 259, 128, 5, shadow);
    rect(1158, 263, 63, 1.3, bright);
    rect(1156, 290, 130, 4, shadow);
    for (let x = 1158; x < 1286; x += 8) rect(x, 283, 1, 9, shadow);
    rect(1156, 283, 130, 1, shadow);
    rect(1277, 306, 43, 35, front);
    rect(1301, 220, 2, 88, shadow);
    rect(1295, 231, 15, 2, shadow);
    circle(1302, 218, 2.4, bright);
    const rock = colors('#101a2a', '#203e4b');
    ridge(
      [
        0, 600, 942, 520, 1051, 430, 1100, 387, 1130, 348, 1190, 341, 1235, 328, 1318, 336, 1385, 298, 1440,
        311,
      ],
      rock,
      0.58,
    );
    path(
      [1100, 387, 1130, 348, 1190, 341, 1154, 355, 1146, 366, 1119, 378, 1103, 407, 1060, 429],
      colors('#49374a', '#a47d6c'),
    );
    for (let i = 0; i < 40; i++) {
      const x = 1308 + rnd() * 150;
      fir(x, 340 + rnd() * 20 - (x - 1308) * 0.16, 22 + rnd() * 82, rock);
    }
    for (let i = 0; i < 15; i++) fir(1100 + rnd() * 55, 387, 24 + rnd() * 46, shadow);
    const deep = colors('#0a1422', '#112e3c');
    grove(
      [0, 358, 610, 399, 732, 454, 874, 510, 972, 536, 1122, 472, 1206, 426, 1320, 402, 1440, 322],
      deep,
      39,
    );
    for (let i = 0; i < 42; i++) {
      const x = 1190 + rnd() * 270;
      fir(x, 475 - (x - 1190) * 0.35, 32 + rnd() ** 2 * 142, deep);
    }
    for (let i = 0; i < 58; i++) {
      const x = 490 + rnd() * 362;
      fir(x, 430 + (x - 490) * 0.28, (30 + rnd() * 103) * (1 - (x - 490) / 465), deep);
    }
    const fade = c.createLinearGradient(0, 0, 980, 0);
    const base = colors('#0d1828', '#faf6ed');
    fade.addColorStop(0, base);
    fade.addColorStop(0.28, `${base}ff`);
    fade.addColorStop(0.49, `${base}ec`);
    fade.addColorStop(0.69, `${base}96`);
    fade.addColorStop(0.88, `${base}0b`);
    fade.addColorStop(1, `${base}00`);
    rect(0, 0, W, H, fade);
    c = canvas.getContext('2d', { alpha: false });
    if (!c) return;
    c.scale(scale, scale);
    const TAU = Math.PI * 2;
    const light = colors('#fff6d2', '#fffef5');
    function halo(x, y, r, color, power) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(0.24, color + '7a');
      g.addColorStop(1, color + '00');
      c.globalAlpha = power;
      rect(x - r, y - r, 2 * r, 2 * r, g);
      c.globalAlpha = 1;
    }
    function frame(t) {
      const turn = t * TAU;
      c.drawImage(page, 0, 0, W, H);
      if (dark) {
        for (const [x, y, a] of [
          [748, 138, 0.12],
          [1194, 90, 1.35],
          [1328, 152, 2.1],
          [845, 64, 3.8],
          [972, 109, 5.1],
        ]) {
          let lum = 0.5 + 0.5 * Math.cos(turn * 2 + a);
          halo(x, y, 14, light, lum * 0.7);
        }
      }
      const phase = (t + 0.08) % 1;
      const a = -3.39 + phase * 3.65;
      const p = (n) => [sx + 135 * Math.cos(n), sy + 135 * Math.sin(n)];
      const [x, y] = p(a);
      const intensity = Math.min(1, phase * 18, (1 - phase) * 18);
      c.save();
      c.globalAlpha = intensity;
      c.lineCap = 'round';
      for (let i = 0; i < 50; i++) {
        const n = a - i * 0.012;
        c.beginPath();
        c.arc(sx, sy, 135, n - 0.0125, n + 0.001);
        c.lineWidth = 2.2 - i * 0.032;
        c.strokeStyle = dark
          ? 'rgba(255,218,162,' + (0.98 - i * 0.019) + ')'
          : 'rgba(185,83,27,' + (0.86 - i * 0.017) + ')';
        c.stroke();
      }
      halo(x, y, 26, dark ? '#ffcd75' : '#ffb457', 0.9 * intensity);
      c.globalAlpha = intensity;
      circle(x, y, 4.7, light, dark ? '#ffdb98' : '#c26a3e');
      if (dark) {
        path([x - 9, y, x + 9, y], undefined, '#fff3d4', 1.25);
        path([x, y - 9, x, y + 9], undefined, '#fff3d4', 1.25);
      }
      c.restore();
      halo(sx, sy, 185, colors('#fff1b1', '#fffdd3'), 0.055 * (1 - Math.cos(turn)));
      c.drawImage(mountains, 0, 0, W, H);
      for (const g of glitter) {
        const theta = g.f * turn + g.ph;
        const v = 0.5 + 0.5 * Math.sin(theta);
        c.globalAlpha = 0.12 + 0.8 * v;
        const lit = Math.abs(g.x - sx + Math.sin(g.y * 0.25 + turn) * 9) < 17 + (g.y - 386) * 0.22;
        rect(
          g.x + Math.sin(theta) * 6,
          g.y + Math.cos(turn * 2 + g.ph) * 0.85,
          g.w * (0.25 + 0.75 * v),
          g.h,
          lit ? colors('#ffce88', '#ffffef') : colors('#ffc5915a', '#fff8d6a1'),
        );
      }
      c.globalAlpha = 1;
      c.drawImage(trees, 0, 0, W, H);
    }
    return frame;
  }
  const canvas = document.querySelector('.hero .observatory');
  const button = document.querySelector('.hero-motion');
  if (!canvas || !button || getComputedStyle(canvas).position !== 'absolute') return;

  const root = document.documentElement;
  const duration = 12000;
  let elapsed = 0;
  let start;
  let request = null;
  let paint;
  let dark;

  function updateControl(playing) {
    button.title = playing ? 'Pause animation' : 'Play animation';
    button.setAttribute('aria-label', button.title);
    button
      .querySelector('path')
      .setAttribute('d', playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M6 4l13 8-13 8z');
    button.querySelector('span').hidden = playing;
  }

  function pause() {
    if (request === null) return;
    cancelAnimationFrame(request);
    request = null;
    updateControl(false);
  }

  function fallback() {
    pause();
    canvas.hidden = button.hidden = true;
    canvas.parentElement.classList.remove('has-observatory');
    paint = null;
    dark = undefined;
  }

  function draw() {
    if (!paint) return false;
    paint(elapsed / duration);
    return true;
  }

  function applyPalette() {
    const night = root.dataset.theme === 'dark';
    if (night === dark) return;
    dark = night;
    // Limit memory on high-density phones with a small visible crop.
    const scale = Math.min(window.devicePixelRatio || 1, matchMedia('(max-width: 740px)').matches ? 1.5 : 2);
    paint = createScene(canvas, dark, scale);
    if (!draw()) return fallback();
    canvas.hidden = button.hidden = false;
    canvas.parentElement.classList.add('has-observatory');
  }

  function tick(now) {
    const time = Math.max(0, now - start);
    if (time >= 1000 / 30 - 1) {
      elapsed = (elapsed + time) % duration;
      start = now;
      if (!draw()) return fallback();
    }
    request = requestAnimationFrame(tick);
  }

  canvas.addEventListener('contextlost', fallback);
  canvas.addEventListener('contextrestored', applyPalette);
  button.addEventListener('click', () => {
    if (request !== null) return pause();
    start = performance.now();
    updateControl(true);
    request = requestAnimationFrame(tick);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
    if (event.matches) pause();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }).observe(canvas);
  new MutationObserver(applyPalette).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  updateControl(false);
  applyPalette();
})();
