import { balls, heroes, range, Tree, Toy } from "./data";
type C = CanvasRenderingContext2D;
const cache = new Map<string, HTMLImageElement>();
export function img(key: string) {
  if (!cache.has(key)) {
    let i = new Image();
    i.src = key.includes("/")
      ? key.startsWith("/")
        ? "." + key
        : key
      : `./items/${key}.webp`;
    cache.set(key, i);
  }
  return cache.get(key)!;
}
export const fir = img("/fir.webp"),
  room = img("/room.jpg");
heroes.forEach((h) => img(h.src));
range(30).forEach((i) => img("t" + i));
range(88).forEach((i) => img("u" + i));
export function disc(
  c: C,
  x: number,
  y: number,
  r: number,
  col: string | CanvasGradient,
) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
}
export function halo(c: C, x: number, y: number, r: number, col: string) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "transparent");
  disc(c, x, y, r, g);
}
export function star(c: C, x: number, y: number, r: number, col = "#fff9ba") {
  c.save();
  c.translate(x, y);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      d = i % 2 ? r * 0.23 : r;
    c.lineTo(d * Math.cos(a), d * Math.sin(a));
  }
  c.fillStyle = col;
  c.fill();
  c.restore();
}
export function fit(
  c: C,
  i: HTMLImageElement,
  x: number,
  y: number,
  size: number,
) {
  if (!i.naturalWidth) return;
  const k = size / Math.max(i.width, i.height);
  c.drawImage(
    i,
    x - (i.width * k) / 2,
    y - (i.height * k) / 2,
    i.width * k,
    i.height * k,
  );
}
export function icon(c: C, id: string, x: number, y: number, size: number) {
  if (!id) return;
  let i = +id.slice(1);
  if (id[0] !== "b") {
    fit(c, img(id), x, y, size);
    return;
  }
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  c.strokeStyle = "#ffdb73";
  c.lineWidth = 4;
  disc(c, 0, -41, 6, "#653414");
  c.stroke();
  c.fillStyle = "#ecad38";
  c.fillRect(-12, -38, 24, 13);
  c.fillStyle = "#fff0b5";
  c.fillRect(-8, -38, 5, 13);
  let g = c.createRadialGradient(-15, -12, 2, 0, 7, 44);
  g.addColorStop(0, "white");
  g.addColorStop(0.22, balls[i]);
  g.addColorStop(0.62, balls[i]);
  g.addColorStop(0.9, "#3b101d");
  g.addColorStop(1, balls[i]);
  if (i === 7) c.globalAlpha = 0.64;
  disc(c, 0, 7, 42, g);
  c.globalAlpha = 0.55;
  disc(c, -16, -12, 10, "white");
  disc(c, -4, -21, 4, "white");
  c.globalAlpha = 0.9;
  if (i > 8) {
    for (let j = -1; j <= 1; j++) {
      star(c, j * 29, 8 - j * j * 6, 12);
      disc(c, j * 29, 24 - j * j * 6, 3, "#ffdd7e");
    }
  }
  c.restore();
}
export const colors = [
  "#ffbf41",
  "#fc3253",
  "#defaff",
  "#449aff",
  "#ab52ff",
  "#ff7428",
  "#bdff47",
  "#ff73be",
  "#ffe18c",
];
export function bulb(
  c: C,
  x: number,
  y: number,
  i: number,
  j: number,
  t: number,
  mode: number,
) {
  const col =
    mode === 3 || i === 4
      ? `hsl(${(j * 25 + t * 0.06) % 360} 100% 63%)`
      : i === 1
        ? colors[[1, 0, 6, 3, 7][j % 5]]
        : colors[i];
  let k =
    mode === 1
      ? 0.78 + 0.22 * Math.sin(t / 700 + j * 11)
      : mode === 2
        ? 0.7 + 0.3 * Math.sin(t / 360 - j * 0.6)
        : 1;
  c.save();
  c.globalAlpha = k;
  halo(c, x, y, 30, col);
  disc(c, x, y, i === 5 ? 10 : 6, col);
  if (i === 8) star(c, x, y, 14);
  else disc(c, x - 1, y - 1, 3.8, "#fffde1");
  c.restore();
}
export const RAIL = { x: 350, y: 940, rx: 300, ry: 52 };
export function trainPose(o: Toy, t: number) {
  const a = (o.x - 350) / 100 + t / 1900;
  const s = Math.sin(a);
  return {
    x: RAIL.x + (RAIL.rx + 8) * Math.cos(a),
    y: RAIL.y + (RAIL.ry + 8) * s,
    depth: 0.84 + 0.18 * (s + 1) / 2,
    back: s < 0,
    flip: s > 0 ? -1 : 1,
  };
}
export function pos(o: Toy, t: number) {
  if (o.id === "t13") {
    const p = trainPose(o, t);
    return { x: p.x, y: p.y };
  }
  return o.id === "t24"
    ? { x: o.x + 190 * Math.sin(t / 1400), y: o.y + 16 * Math.cos(t / 1400) }
    : o;
}
function rails(c: C, from: number, to: number) {
  const { x: cx, y: cy, rx, ry } = RAIL;
  c.save();
  c.lineCap = "round";
  for (let a = Math.ceil(from / 0.105) * 0.105; a < to; a += 0.105) {
    const ca = Math.cos(a), sa = Math.sin(a);
    c.beginPath();
    c.moveTo(cx + (rx - 15) * ca, cy + (ry - 15) * sa);
    c.lineTo(cx + (rx + 15) * ca, cy + (ry + 15) * sa);
    c.strokeStyle = "rgba(40, 20, 10, .5)";
    c.lineWidth = 5;
    c.stroke();
    c.beginPath();
    c.moveTo(cx + (rx - 12) * ca, cy + (ry - 12) * sa);
    c.lineTo(cx + (rx + 12) * ca, cy + (ry + 12) * sa);
    c.strokeStyle = "rgba(160, 100, 50, .78)";
    c.lineWidth = 2;
    c.stroke();
  }
  const pairs: [number, string, number][] = [
    [-6, "#2a140b", 5],
    [-6, "#cf9a4d", 2],
    [6, "#2a140b", 5],
    [6, "#cf9a4d", 2],
  ];
  for (const [off, col, w] of pairs) {
    c.beginPath();
    c.ellipse(cx, cy, rx + off, ry + off, 0, from, to);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  c.restore();
}
export type Motion = {
  idx?: number;
  drag?: Toy;
  from?: number;
  at?: number;
  final?: number;
  power?: number;
  low?: boolean;
};
export function paint(c: C, tree: Tree, t: number, m: Motion = {}) {
  c.save();
  const fin = m.final,
    fx = m.power,
    lit = fin !== undefined;
  const l =
    fx === 5 || fx === 3
      ? 4
      : fx === 0
        ? 1
        : lit && tree.light < 0
          ? 0
          : tree.light;
  const drawToy = (o: Toy, i: number) => {
    if (i === m.idx && m.drag) return;
    if (o.id === "t13") {
      const p = trainPose(o, t);
      const s = o.s * 0.92;
      c.save();
      c.translate(p.x, p.y + 4);
      c.scale(1, 0.3);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.52);
      g.addColorStop(0, "rgba(15,6,2,.45)");
      g.addColorStop(1, "transparent");
      disc(c, 0, 0, s * 0.52, g);
      c.restore();
      c.save();
      c.translate(p.x, p.y - 6 * p.depth);
      c.scale(p.flip * p.depth, p.depth);
      if (!m.low && tree.items.length < 85) {
        c.shadowColor = "#140600a8";
        c.shadowBlur = 6;
        c.shadowOffsetY = 4;
      }
      icon(c, "t13", 0, 0, s);
      c.restore();
      return;
    }
    let { x, y } = pos(o, t),
      r = o.r,
      s = o.s;
    if (o.floor) {
      s *= 0.86 + (Math.min(952, Math.max(880, o.y)) - 880) / 474;
      c.save();
      c.translate(x, y + s * 0.34);
      c.scale(1, 0.32);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.55);
      g.addColorStop(0, "rgba(15,6,2,.42)");
      g.addColorStop(1, "transparent");
      disc(c, 0, 0, s * 0.55, g);
      c.restore();
    }
    const age = t - (m.at ?? -5000) - (i - (m.from ?? 0)) * 54;
    if (!m.low && i >= (m.from ?? Infinity) && age < 2200) {
      if (age < 0) return;
      const q = Math.max(0, 1 - age / 440);
      y += (1020 - y) * q * q;
      r += Math.sin(age * 0.013) * 23 * (1 - age / 2200);
      s *= 1 + 0.12 * Math.sin(q * 11);
      if (age > 350 && age < 990)
        for (let a = 0; a < 7; a++)
          star(
            c,
            x + (Math.cos(a * 5) * age) / 14,
            y + (Math.sin(a * 5) * age) / 14,
            8 * (1 - age / 990),
          );
    }
    c.save();
    c.translate(x, y);
    c.rotate((r * Math.PI) / 180);
    if (m.idx === i) {
      disc(c, 0, 0, s * 0.58, "#fff4");
      c.lineWidth = 3;
      c.strokeStyle = "#ffd865";
      c.stroke();
    }
    if (!m.low && tree.items.length < 85) {
      c.shadowColor = "#140600a8";
      c.shadowBlur = o.floor ? 8 : 5;
      c.shadowOffsetY = o.floor ? 6 : 3;
    }
    if (o.id === "u55") c.filter = `hue-rotate(${(t / 15) % 360}deg)`;
    icon(c, o.id, 0, 0, s);
    if (lit && fin > 3000)
      star(c, -s * 0.18, -s * 0.12, 5 + 4 * Math.sin(i + t / 400));
    c.restore();
  };
  if (lit || fx === 7 || fx === 0) halo(c, 350, 580, 480, "#ffba32ba");
  if (fx === 8) halo(c, 350, 580, 480, "#ff7fa5a6");
  if (fx === 9) halo(c, 350, 580, 480, "#8fd0ff9e");
  if (fx === 10) halo(c, 350, 580, 480, "#ffb52fa8");
  rails(c, Math.PI, Math.PI * 2);
  tree.items.forEach((o, i) => {
    if (o.id === "t13" && trainPose(o, t).back) drawToy(o, i);
  });
  c.save();
  if (lit && fin < 4200) c.globalAlpha = 0.52 + 0.48 * Math.max(0, fin / 4200);
  if (fir.naturalWidth) c.drawImage(fir, 42, 65, 616, 880);
  c.restore();
  rails(c, 0, Math.PI);

  let n = 0;
  if (l >= 0)
    for (let row = 0; row < 6; row++) {
      const y = 173 + row * 119,
        w = 44 + row * 40,
        d = 28 + row * 8;
      c.beginPath();
      c.moveTo(350 - w, y);
      c.quadraticCurveTo(350, y + d * 2, 350 + w, y);
      c.strokeStyle = "#282116";
      c.lineWidth = 3;
      c.stroke();
      for (let j = 0; j <= 6 + row * 3; j++) {
        let u = (j / (6 + row * 3)) * 2 - 1;
        n++;
        if (!lit || fin > 1800 + row * 330 + j * 10) {
          const x = 350 + u * w,
            b = y + d * (1 - u * u);
          bulb(c, x, b, l, n, t, tree.mode);
          if (!m.low && Math.sin(n * 341 + t / 660) > 0.88)
            star(c, x, b, (11 * (Math.sin(n * 341 + t / 660) - 0.88)) / 0.12);
        }
      }
    }
  if (!lit || fin > 1400) {
    if (lit || tree.top) halo(c, 350, 76, 100, "#ffbf37db");
    icon(c, tree.top || (lit ? "t14" : ""), 350, 74, 136);
  }
  const order = tree.items
    .map((o, i) => ({ o, i }))
    .filter(({ o }) => !(o.id === "t13" && trainPose(o, t).back));
  order.sort((a, b) => {
    const fa = a.o.floor || a.o.id === "t13";
    const fb = b.o.floor || b.o.id === "t13";
    if (fa !== fb) return fa ? 1 : -1;
    if (!fa) return a.i - b.i;
    const ya = a.o.id === "t13" ? trainPose(a.o, t).y : a.o.y;
    const yb = b.o.id === "t13" ? trainPose(b.o, t).y : b.o.y;
    return ya - yb;
  });
  order.forEach(({ o, i }) => drawToy(o, i));
  if (m.drag) halo(c, m.drag.x, m.drag.y, 90, "#fff495cc");
  c.restore();
}
export function automatic(h: number, tree: Tree): Tree {
  const items = [...tree.items];
  let n = 0;
  for (let row = 0; row < 6; row++)
    for (let j = 0; j < row + 2; j++) {
      let y =
          h === 1
            ? 500 + Math.random() * 360
            : 210 + row * 119 + (h ? Math.random() * 42 : 0),
        x =
          350 +
          (h === 1 ? Math.random() * 2 - 1 : (j / (row + 1)) * 2 - 1) *
            (0.301 * y - 15);
      let k = h === 0 ? (row + Math.min(j, row + 1 - j)) % 8 : n % 8;
      items.push({
        id:
          (h === 0 ? k === 2 : n % 4 === 3) && h !== 2
            ? "b" + [1, 0, 9, 5, 3, 2, n % 12, 9, 10, 6, 4][h]
            : "u" + (h * 8 + k),
        x,
        y,
        s: 68,
        r: h ? Math.random() * 26 - 13 : 0,
      });
      n++;
    }
  return {
    ...tree,
    items,
    top: [
      "t14", "t16", "t12", "t19", "t20", "t15", "t17", "t14",
      "t16", "t14", "t12",
    ][h],
    light: [0, 1, 5, 7, 6, 4, 1, 0, 2, 6, 0][h],
  };
}
