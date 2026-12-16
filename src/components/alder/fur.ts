// Draws Alder's fluffy body once into a canvas: thousands of tiny fur strokes
// combed away from the face, lit from the top left. The face features are
// separate SVG shapes so they can move.

export const ALDER_W = 240;
export const ALDER_H = 296;
// Body coordinates start 16px down so the leaf sprout has room above it.
export const ALDER_TOP = 16;

type Pt = { x: number; y: number };
type Seg = [Pt, Pt, Pt, Pt];
type RGB = [number, number, number];

const pt = (x: number, y: number): Pt => ({ x, y });

// Bell-shaped hooded silhouette, clockwise from the top.
const BODY: Seg[] = [
  [pt(120, 14), pt(168, 14), pt(204, 54), pt(206, 112)],
  [pt(206, 112), pt(208, 162), pt(224, 205), pt(216, 236)],
  [pt(216, 236), pt(209, 258), pt(160, 262), pt(120, 262)],
  [pt(120, 262), pt(80, 262), pt(31, 258), pt(24, 236)],
  [pt(24, 236), pt(16, 205), pt(32, 162), pt(34, 112)],
  [pt(34, 112), pt(36, 54), pt(72, 14), pt(120, 14)],
];

const FACE = { cx: 120, cy: 122, a: 60, b: 49, n: 2.8 };

const PALETTE: [number, RGB][] = [
  [0, [172, 142, 104]],
  [0.25, [212, 186, 148]],
  [0.55, [238, 220, 190]],
  [0.8, [250, 238, 216]],
  [1, [255, 251, 242]],
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

function color(shade: number, alpha: number): string {
  const s = clamp(shade);
  let i = 1;
  while (i < PALETTE.length - 1 && PALETTE[i][0] < s) i++;
  const [t0, c0] = PALETTE[i - 1];
  const [t1, c1] = PALETTE[i];
  const k = (s - t0) / (t1 - t0);
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * k);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * k);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * k);
  return `rgba(${r},${g},${b},${alpha})`;
}

function bez(s: Seg, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * s[0].x + 3 * u * u * t * s[1].x + 3 * u * t * t * s[2].x + t * t * t * s[3].x,
    y: u * u * u * s[0].y + 3 * u * u * t * s[1].y + 3 * u * t * t * s[2].y + t * t * t * s[3].y,
  };
}

function bezTangent(s: Seg, t: number): Pt {
  const u = 1 - t;
  return {
    x: 3 * u * u * (s[1].x - s[0].x) + 6 * u * t * (s[2].x - s[1].x) + 3 * t * t * (s[3].x - s[2].x),
    y: 3 * u * u * (s[1].y - s[0].y) + 6 * u * t * (s[2].y - s[1].y) + 3 * t * t * (s[3].y - s[2].y),
  };
}

function facePoint(theta: number): Pt {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const e = 2 / FACE.n;
  return {
    x: FACE.cx + FACE.a * Math.sign(c) * Math.abs(c) ** e,
    y: FACE.cy + FACE.b * Math.sign(s) * Math.abs(s) ** e,
  };
}

function faceNormal(p: Pt): Pt {
  const dx = (p.x - FACE.cx) / FACE.a;
  const dy = (p.y - FACE.cy) / FACE.b;
  const nx = (Math.sign(dx) * Math.abs(dx) ** (FACE.n - 1)) / FACE.a;
  const ny = (Math.sign(dy) * Math.abs(dy) ** (FACE.n - 1)) / FACE.b;
  const len = Math.hypot(nx, ny) || 1;
  return { x: nx / len, y: ny / len };
}

const insideFace = (x: number, y: number, pad: number) =>
  Math.abs((x - FACE.cx) / (FACE.a + pad)) ** FACE.n + Math.abs((y - FACE.cy) / (FACE.b + pad)) ** FACE.n < 1;

function bodyPath(): Path2D {
  const path = new Path2D();
  path.moveTo(BODY[0][0].x, BODY[0][0].y);
  for (const s of BODY) path.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
  path.closePath();
  return path;
}

function facePath(): Path2D {
  const path = new Path2D();
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const p = facePoint((i / steps) * Math.PI * 2);
    if (i === 0) path.moveTo(p.x, p.y);
    else path.lineTo(p.x, p.y);
  }
  path.closePath();
  return path;
}

export function renderAlder(canvas: HTMLCanvasElement, scale: number) {
  canvas.width = Math.round(ALDER_W * scale);
  canvas.height = Math.round(ALDER_H * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.translate(0, ALDER_TOP);
  ctx.lineCap = "round";

  const rnd = mulberry32(11);
  const between = (lo: number, hi: number) => lo + rnd() * (hi - lo);
  const body = bodyPath();
  const face = facePath();

  // Light comes from the top left; the underside and right edge sit in shade.
  const baseShade = (x: number, y: number) =>
    0.6 + 0.32 * (-((x - 120) / 105) * 0.55 - ((y - 120) / 150) * 0.85);

  const stroke = (x: number, y: number, angle: number, len: number, width: number, style: string, bend: number) => {
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    const mx = x + Math.cos(angle) * len * 0.5 - Math.sin(angle) * bend;
    const my = y + Math.sin(angle) * len * 0.5 + Math.cos(angle) * bend;
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();
  };

  // Undercoat so there are never gaps between strokes.
  const base = ctx.createRadialGradient(92, 64, 10, 120, 150, 210);
  base.addColorStop(0, "#f3e5cc");
  base.addColorStop(0.55, "#e1cba8");
  base.addColorStop(1, "#b99f7c");
  ctx.fillStyle = base;
  ctx.fill(body);

  // Fur: dark short undercoat first, then the main coat, then bright tips.
  const layers = [
    { count: 6500, len: [5, 9], width: [1.1, 1.8], shift: -0.2, alpha: [0.6, 0.9] },
    { count: 9500, len: [7, 13], width: [0.9, 1.6], shift: 0, alpha: [0.6, 0.9] },
    { count: 4500, len: [6, 11], width: [0.8, 1.3], shift: 0.16, alpha: [0.45, 0.8] },
  ];
  for (const layer of layers) {
    let drawn = 0;
    let guard = 0;
    while (drawn < layer.count && guard++ < layer.count * 6) {
      const x = between(12, 228);
      const y = between(8, 268);
      if (!ctx.isPointInPath(body, x * scale, (y + ALDER_TOP) * scale)) continue;
      if (insideFace(x, y, 4)) continue;
      // Comb direction: away from the face and downward, with some wildness.
      const fx = x - FACE.cx;
      const fy = y - FACE.cy;
      const fl = Math.hypot(fx, fy) || 1;
      let dx = (fx / fl) * 0.55;
      let dy = (fy / fl) * 0.45 + 0.65;
      const dl = Math.hypot(dx, dy) || 1;
      dx /= dl;
      dy /= dl;
      const angle = Math.atan2(dy, dx) + between(-0.45, 0.45);
      const shade = baseShade(x, y) + layer.shift + between(-0.11, 0.11);
      stroke(
        x,
        y,
        angle,
        between(layer.len[0], layer.len[1]),
        between(layer.width[0], layer.width[1]),
        color(shade, between(layer.alpha[0], layer.alpha[1])),
        between(-2.2, 2.2),
      );
      drawn++;
    }
  }

  // Fuzzy silhouette: hairs that poke out past the edge.
  const segWeights = BODY.map((s) => Math.hypot(s[3].x - s[0].x, s[3].y - s[0].y) + 20);
  const totalWeight = segWeights.reduce((a, b) => a + b, 0);
  const pickSeg = () => {
    let r = rnd() * totalWeight;
    for (let i = 0; i < BODY.length; i++) {
      r -= segWeights[i];
      if (r <= 0) return BODY[i];
    }
    return BODY[BODY.length - 1];
  };
  for (let i = 0; i < 2600; i++) {
    const seg = pickSeg();
    const t = rnd();
    const p = bez(seg, t);
    const tan = bezTangent(seg, t);
    const tl = Math.hypot(tan.x, tan.y) || 1;
    const nx = tan.y / tl;
    const ny = -tan.x / tl;
    const wispy = rnd() < 0.1;
    const angle = Math.atan2(ny, nx) + between(-0.5, 0.5);
    const shade = baseShade(p.x, p.y) + between(-0.05, 0.14);
    stroke(
      p.x - nx * 3,
      p.y - ny * 3,
      angle,
      wispy ? between(12, 18) : between(7, 12),
      wispy ? between(0.7, 1.0) : between(0.9, 1.5),
      color(shade, wispy ? 0.5 : between(0.65, 0.92)),
      between(-2, 2),
    );
  }

  // Form shading: darker underneath and on the right, only where there is fur.
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const under = ctx.createLinearGradient(0, 150, 0, 268);
  under.addColorStop(0, "rgba(120,88,52,0)");
  under.addColorStop(1, "rgba(120,88,52,0.4)");
  ctx.fillStyle = under;
  ctx.fillRect(0, 100, ALDER_W, 190);
  const side = ctx.createLinearGradient(110, 0, 232, 0);
  side.addColorStop(0, "rgba(120,88,52,0)");
  side.addColorStop(1, "rgba(120,88,52,0.32)");
  ctx.fillStyle = side;
  ctx.fillRect(100, 0, 140, 280);
  ctx.restore();

  // Soft shadow where the face sits inside the hood.
  ctx.save();
  ctx.shadowColor = "rgba(96,64,36,0.72)";
  ctx.shadowBlur = 20 * scale;
  ctx.shadowOffsetY = 3 * scale;
  ctx.fillStyle = "#9c7c58";
  ctx.fill(face);
  ctx.restore();

  // The smooth face.
  const skin = ctx.createRadialGradient(108, 104, 8, 120, 128, 84);
  skin.addColorStop(0, "#fff4e0");
  skin.addColorStop(0.65, "#f8e3c6");
  skin.addColorStop(1, "#ebcca5");
  ctx.fillStyle = skin;
  ctx.fill(face);

  // Gentle inner shading around the face edge.
  ctx.save();
  ctx.clip(face);
  ctx.shadowColor = "rgba(150,100,64,0.5)";
  ctx.shadowBlur = 14 * scale;
  ctx.strokeStyle = "rgba(150,100,64,0.35)";
  ctx.lineWidth = 8;
  ctx.stroke(face);
  ctx.restore();

  // Fur tips curling over the edge of the face, so it looks tucked into the hood.
  for (let i = 0; i < 1100; i++) {
    const theta = rnd() * Math.PI * 2;
    const p = facePoint(theta);
    const n = faceNormal(p);
    const angle = Math.atan2(-n.y, -n.x) + between(-0.4, 0.4);
    const shade = 0.78 + between(-0.12, 0.2) + (n.y > 0.4 ? -0.1 : 0);
    stroke(
      p.x + n.x * between(1.5, 5.5),
      p.y + n.y * between(1.5, 5.5),
      angle,
      between(3, 8),
      between(0.9, 1.5),
      color(shade, between(0.55, 0.92)),
      between(-1.5, 1.5),
    );
  }
}
