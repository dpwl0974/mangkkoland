// 공원 타일셋(32×32, 8열)을 그려 PNG로 저장한다.
// 실행: node art/park/tileset.mjs
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const T = 32;
const COLS = 8;
const ROWS = 9;
const W = COLS * T;
const H = ROWS * T;
const OUT = fileURLToPath(
  new URL('../../apps/client/public/assets/tiles/park.png', import.meta.url),
);

const C = {
  grass: '#8abf57',
  grassLight: '#a0cf6a',
  grassDark: '#74a948',
  path: '#e0c08a',
  pathLight: '#edd3a4',
  pathDark: '#c9a268',
  pathEdge: '#a97f4a',
  water: '#62b6d6',
  waterLight: '#9ad8ea',
  waterDeep: '#4a9fc4',
  foam: '#d6f2f4',
  bank: '#5d8a3b',
  leaf: '#4f8f45',
  leafLight: '#6cae55',
  leafHi: '#8cc868',
  leafDark: '#37703a',
  leafLine: '#24512f',
  pink: '#f0a8bd',
  pinkLight: '#f9c9d5',
  pinkHi: '#ffe6ea',
  pinkDark: '#d9819f',
  pinkLine: '#a5557a',
  trunk: '#8f6038',
  trunkLight: '#ad7a4b',
  trunkDark: '#6b4527',
  line: '#3b2418',
  stone: '#a9aeb0',
  stoneLight: '#cfd3d2',
  stoneDark: '#7d8488',
  stoneLine: '#4c5257',
  lamp: '#ffe9a3',
  iron: '#4b5560',
  white: '#fffaf2',
  red: '#e2616a',
  yellow: '#f4d35e',
};

const px = Buffer.alloc(W * H * 4);

/** 타일 번호 기준 좌표에 점을 찍는다. w·h를 넘는 좌표는 무시해 옆 타일을 침범하지 않게 한다. */
function canvas(tile, w = T, h = T) {
  const ox = (tile % COLS) * T;
  const oy = Math.floor(tile / COLS) * T;
  const set = (x, y, hex, a = 255) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = ((oy + y) * W + ox + x) * 4;
    px[i] = parseInt(hex.slice(1, 3), 16);
    px[i + 1] = parseInt(hex.slice(3, 5), 16);
    px[i + 2] = parseInt(hex.slice(5, 7), 16);
    px[i + 3] = a;
  };
  const rect = (x, y, rw, rh, hex, a) => {
    for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, hex, a);
  };
  return { set, rect };
}

const tuft = (c, x, y, hex) => [
  c.set(x, y, hex),
  c.set(x + 1, y + 1, hex),
  c.set(x + 2, y, hex),
];

function grass(tile, tufts) {
  const c = canvas(tile);
  c.rect(0, 0, T, T, C.grass);
  tufts.forEach(([x, y, light]) => tuft(c, x, y, light ? C.grassLight : C.grassDark));
}

// ── 지형: 네 모서리(왼위 1, 오른위 2, 오른아래 4, 왼아래 8)로 모양이 정해진다 ──
function terrain(base, bits, paint) {
  const c = canvas(base + bits);
  const [tl, tr, br, bl] = [1, 2, 4, 8].map((b) => (bits & b ? 1 : 0));
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const u = (x + 0.5) / T;
      const v = (y + 0.5) / T;
      const mix = tl * (1 - u) * (1 - v) + tr * u * (1 - v) + br * u * v + bl * (1 - u) * v;
      // 타일마다 반복되는 물결이라 옆 타일과 경계가 이어진다.
      const wobble =
        0.035 * Math.sin(2 * Math.PI * (2 * u + v)) + 0.03 * Math.sin(2 * Math.PI * (3 * v - u));
      const flat = bits === 0 || bits === 15;
      c.set(x, y, paint(flat ? mix : mix + wobble, bits));
    }
  }
  return c;
}

function pathColor(f) {
  if (f < 0.46) return C.grass;
  if (f < 0.5) return C.grassDark;
  if (f < 0.55) return C.pathEdge;
  if (f < 0.61) return C.pathDark;
  return C.path;
}

function waterColor(f) {
  if (f < 0.43) return C.grass;
  if (f < 0.5) return C.bank;
  if (f < 0.55) return C.foam;
  if (f < 0.64) return C.waterLight;
  return C.water;
}

for (let bits = 0; bits < 16; bits++) {
  const p = terrain(0, bits, pathColor);
  if (bits === 0) tuft(p, 20, 9, C.grassDark);
  if (bits === 15) {
    [
      [5, 6],
      [22, 13],
      [11, 24],
    ].forEach(([x, y]) => {
      p.rect(x, y, 3, 2, C.pathLight);
      p.rect(x, y + 2, 3, 1, C.pathDark);
    });
    p.set(27, 26, C.pathDark);
    p.set(15, 3, C.pathDark);
  }
  const w = terrain(16, bits, waterColor);
  if (bits === 15) {
    w.rect(4, 8, 7, 1, C.waterLight);
    w.rect(6, 9, 3, 1, C.waterDeep);
    w.rect(19, 21, 8, 1, C.waterLight);
    w.rect(21, 22, 4, 1, C.waterDeep);
  }
}

// ── 잔디 변형 ──
grass(32, [
  [6, 7, 0],
  [21, 20, 1],
]);
grass(33, [
  [14, 5, 1],
  [4, 22, 0],
  [24, 15, 0],
]);
grass(34, [[17, 25, 0]]);
grass(35, [
  [9, 14, 1],
  [25, 4, 1],
]);

// ── 꽃과 풀숲 ──
function flowers(tile, petal, heart) {
  const c = canvas(tile);
  [
    [7, 9],
    [21, 6],
    [14, 20],
    [25, 22],
  ].forEach(([x, y]) => {
    c.rect(x, y + 2, 1, 5, C.leafDark);
    c.set(x - 1, y + 5, C.leaf);
    c.set(x + 1, y + 4, C.leaf);
    c.rect(x - 1, y - 1, 3, 3, petal);
    c.set(x - 2, y, petal);
    c.set(x + 2, y, petal);
    c.set(x, y - 2, petal);
    c.set(x, y + 2, petal);
    c.set(x, y, heart);
  });
}
flowers(36, C.red, C.yellow);
flowers(37, C.yellow, C.trunkLight);
flowers(38, C.white, C.yellow);

{
  const c = canvas(39);
  for (let i = 0; i < 11; i++) {
    const x = 3 + Math.round(i * 2.5);
    const h = 13 + ((i * 7) % 9);
    const lean = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0;
    for (let j = 0; j < h; j++) {
      const bend = j > h * 0.6 ? lean : 0;
      const hex = j > h * 0.7 ? C.leafHi : j > h * 0.35 ? C.leafLight : C.leaf;
      c.set(x + bend, 29 - j, hex);
      c.set(x + 1 + bend, 29 - j, C.leafDark);
    }
  }
}

// ── 둥근 잎 덩어리: 원을 겹쳐 그리고 위에서 빛이 들게 칠한다 ──
function blob(c, circles, tone, w, h) {
  const inside = (x, y) => circles.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      if (edge) {
        c.set(x, y, tone.line);
        continue;
      }
      // 가장 앞(나중에 그린) 덩어리의 위쪽일수록 밝다.
      const [, cy, r, cx] = [...circles]
        .reverse()
        .map(([a, b, s]) => [0, b, s, a])
        .find(([, b, s, a]) => (x - a) ** 2 + (y - b) ** 2 <= s * s);
      const light = -(y - cy) / r - (x - cx) / r / 2.5;
      const dither = (x + y) % 2 ? 0.06 : -0.06;
      const l = light + dither;
      c.set(x, y, l > 0.68 ? tone.hi : l > 0.2 ? tone.light : l > -0.5 ? tone.base : tone.dark);
    }
  }
}

const GREEN = {
  line: C.leafLine,
  hi: C.leafHi,
  light: C.leafLight,
  base: C.leaf,
  dark: C.leafDark,
};
const PINK = {
  line: C.pinkLine,
  hi: C.pinkHi,
  light: C.pinkLight,
  base: C.pink,
  dark: C.pinkDark,
};

function shadow(c, cx, cy, rx, ry, w, h) {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) c.set(x, y, C.leafLine, 70);
}

// 수풀 울타리
{
  const c = canvas(40);
  shadow(c, 16, 28, 15, 3, T, T);
  blob(
    c,
    [
      [8, 15, 8],
      [24, 15, 8],
      [16, 12, 9],
      [9, 21, 8],
      [23, 21, 8],
      [16, 20, 9],
    ],
    GREEN,
    T,
    T,
  );
}

// 바위
{
  const c = canvas(41);
  shadow(c, 16, 27, 13, 3, T, T);
  blob(
    c,
    [
      [12, 19, 8],
      [20, 18, 9],
    ],
    { line: C.stoneLine, hi: C.stoneLight, light: C.stoneLight, base: C.stone, dark: C.stoneDark },
    T,
    T,
  );
}

// 벤치 (가로 두 칸)
{
  const c = canvas(42, T * 2, T);
  shadow(c, 32, 28, 28, 3, T * 2, T);
  [9, 52].forEach((x) => {
    c.rect(x, 6, 3, 22, C.iron);
    c.rect(x, 6, 1, 22, C.line);
  });
  [6, 11].forEach((y) => {
    c.rect(4, y, 56, 4, C.line);
    c.rect(5, y, 54, 3, C.trunkLight);
    c.rect(5, y + 2, 54, 1, C.trunk);
  });
  c.rect(3, 17, 58, 7, C.line);
  c.rect(4, 18, 56, 3, C.trunkLight);
  c.rect(4, 21, 56, 2, C.trunk);
}

// 가로등 (위 47, 아래 55)
{
  const c = canvas(47, T, T * 2);
  shadow(c, 16, 59, 8, 3, T, T * 2);
  c.rect(14, 20, 4, 38, C.line);
  c.rect(15, 20, 2, 38, C.iron);
  c.rect(11, 55, 10, 4, C.line);
  c.rect(12, 56, 8, 2, C.iron);
  c.rect(9, 5, 14, 16, C.line);
  c.rect(11, 8, 10, 11, C.lamp);
  c.rect(12, 9, 3, 6, C.white);
  c.rect(7, 4, 18, 3, C.line);
  c.rect(12, 2, 8, 2, C.line);
}

// 표지판
{
  const c = canvas(45);
  shadow(c, 16, 29, 9, 2, T, T);
  c.rect(14, 16, 4, 13, C.line);
  c.rect(15, 16, 2, 12, C.trunk);
  c.rect(4, 4, 24, 14, C.line);
  c.rect(5, 5, 22, 11, C.trunkLight);
  c.rect(5, 15, 22, 2, C.trunk);
  // 발바닥 무늬
  c.rect(14, 10, 5, 4, C.white);
  [
    [12, 8],
    [15, 7],
    [18, 7],
    [20, 9],
  ].forEach(([x, y]) => c.rect(x, y, 2, 2, C.white));
}

// 연잎
{
  const c = canvas(46);
  const pad = (cx, cy, r) => {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = (x / r) ** 2 + (y / (r * 0.65)) ** 2;
        if (d > 1 || (x > 0 && Math.abs(y) < x * 0.35)) continue;
        c.set(cx + x, cy + y, d > 0.72 ? C.leafDark : y < 0 ? C.leafLight : C.leaf);
      }
  };
  pad(11, 12, 8);
  pad(23, 23, 6);
  c.rect(8, 9, 5, 3, C.pinkLight);
  c.rect(9, 8, 3, 2, C.pinkHi);
  c.set(10, 10, C.yellow);
}

// ── 나무 (3×3칸, 줄기는 아래 가운데 칸) ──
function tree(tile, tone) {
  const S = T * 3;
  const c = canvas(tile, S, S);
  shadow(c, 48, 89, 26, 5, S, S);
  for (let y = 60; y < 90; y++) {
    const flare = y > 84 ? y - 84 : 0;
    for (let x = 41 - flare; x <= 54 + flare; x++) {
      const edge = x === 41 - flare || x === 54 + flare || y === 89;
      const hex = edge ? C.line : x < 45 ? C.trunkLight : x > 50 ? C.trunkDark : C.trunk;
      c.set(x, y, hex);
    }
  }
  c.rect(46, 72, 1, 6, C.trunkDark);
  c.rect(49, 78, 1, 5, C.trunkDark);
  blob(
    c,
    [
      [48, 40, 32],
      [21, 40, 18],
      [75, 40, 18],
      [32, 22, 19],
      [64, 22, 19],
      [48, 18, 17],
      [31, 53, 16],
      [65, 53, 16],
      [48, 48, 20],
    ],
    tone,
    S,
    S,
  );
}
tree(48, GREEN);
tree(51, PINK);

// ── PNG 저장 ──
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

const head = Buffer.alloc(13);
head.writeUInt32BE(W, 0);
head.writeUInt32BE(H, 4);
head.set([8, 6, 0, 0, 0], 8);
const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]),
);
