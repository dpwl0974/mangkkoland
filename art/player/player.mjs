// 플레이어(산책시키는 사람) 스프라이트시트를 그려 PNG로 저장한다.
// 실행: node art/player/player.mjs
// 한 칸 32×48, 가로: 서기 / 왼발 / 오른발, 세로: 앞 / 옆(오른쪽) / 뒤
import { Buffer } from 'node:buffer';
import { fileURLToPath, URL } from 'node:url';
import { writePng } from '../lib/png.mjs';

const FW = 32;
const FH = 48;
const COLS = 3;
const ROWS = 3;
const W = FW * COLS;
const H = FH * ROWS;
const OUT = fileURLToPath(
  new URL('../../apps/client/public/assets/sprites/player.png', import.meta.url),
);

const C = {
  line: '#3b2418',
  hair: '#6b4630',
  hairLight: '#8a5f42',
  hairDark: '#523322',
  skin: '#ffdcbc',
  skinDark: '#efb996',
  blush: '#f7a9a0',
  eye: '#2a1a12',
  white: '#fffaf2',
  stripe: '#5fa86a',
  shirtDark: '#dcd6c4',
  jeans: '#5a7fb0',
  jeansDark: '#45648f',
  shoe: '#fffaf2',
  shoeDark: '#cfc6b6',
  bag: '#e8d05a',
  bagDark: '#c4a93f',
};

const px = Buffer.alloc(W * H * 4);

function frame(col, row) {
  const cells = Array.from({ length: FH }, () => Array(FW).fill(null));
  const set = (x, y, hex) => {
    if (x >= 0 && y >= 0 && x < FW && y < FH) cells[y][x] = hex;
  };
  const rect = (x, y, w, h, hex) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, hex);
  };
  /** 네 모서리를 깎은 사각형. cuts는 위에서부터 줄마다 깎을 칸 수. */
  const round = (x, y, w, h, hex, cuts) => {
    for (let j = 0; j < h; j++) {
      const cut = cuts[Math.min(j, h - 1 - j)] ?? 0;
      rect(x + cut, y + j, w - cut * 2, 1, hex);
    }
  };
  const save = () => {
    const put = (x, y, hex, a) => {
      const i = ((row * FH + y) * W + col * FW + x) * 4;
      for (let k = 0; k < 3; k++) px[i + k] = parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16);
      px[i + 3] = a;
    };
    for (let y = 0; y < FH; y++) {
      for (let x = 0; x < FW; x++) {
        const near = [cells[y][x - 1], cells[y][x + 1], cells[y - 1]?.[x], cells[y + 1]?.[x]];
        if (cells[y][x]) put(x, y, cells[y][x], 255);
        else if (near.some(Boolean)) put(x, y, C.line, 255);
        else if (((x - 15.5) / 11) ** 2 + ((y - 45) / 2.6) ** 2 <= 1) put(x, y, '#24512f', 70);
      }
    }
  };
  return { set, rect, round, save };
}

/** 줄무늬 티셔츠 */
function shirt(f, x, y, w, h) {
  f.rect(x, y, w, h, C.white);
  for (let j = 1; j < h; j += 3) f.rect(x, y + j, w, 1, C.stripe);
  f.rect(x + w - 1, y, 1, h, C.shirtDark);
}

function leg(f, x, y, h, toe = 0) {
  f.rect(x, y, 4, h, C.jeans);
  f.rect(x + 3, y, 1, h, C.jeansDark);
  f.rect(x - (toe < 0 ? 1 : 0), y + h, 4 + Math.abs(toe), 3, C.shoe);
  f.rect(x - (toe < 0 ? 1 : 0), y + h + 2, 4 + Math.abs(toe), 1, C.shoeDark);
}

// step: 0 서기, 1 왼발, 2 오른발. 발을 내딛는 순간 몸이 1칸 올라간다.
function front(step) {
  const f = frame(step, 0);
  const up = step ? -1 : 0;
  leg(f, 11, 33 + up, step === 1 ? 7 : 10 - up);
  leg(f, 17, 33 + up, step === 2 ? 7 : 10 - up);
  f.rect(15, 34 + up, 2, 8, C.line);

  const swing = [0, 1, -1][step];
  f.rect(7, 23 + up, 3, 5, C.white);
  f.rect(7, 25 + up, 3, 1, C.stripe);
  f.rect(7, 28 + up, 3, 4 - swing, C.skin);
  f.rect(22, 23 + up, 3, 5, C.white);
  f.rect(22, 25 + up, 3, 1, C.stripe);
  f.rect(22, 28 + up, 3, 4 + swing, C.skin);
  shirt(f, 11, 22 + up, 10, 11);
  f.rect(10, 23 + up, 1, 9, C.line);
  f.rect(21, 23 + up, 1, 9, C.line);
  // 가방 끈과 가방
  for (let i = 0; i < 8; i++) f.rect(12 + i, 22 + i + up, 2, 1, C.bag);
  f.rect(18, 29 + up, 5, 5, C.bag);
  f.rect(18, 33 + up, 5, 1, C.bagDark);
  f.rect(20, 30 + up, 1, 1, C.white);

  head(f, up);
  f.round(9, 9 + up, 14, 12, C.skin, [2, 1]);
  // 앞머리
  f.rect(8, 7 + up, 16, 4, C.hair);
  f.rect(9, 11 + up, 4, 1, C.hair);
  f.rect(15, 11 + up, 3, 1, C.hair);
  f.rect(20, 11 + up, 3, 1, C.hair);
  f.rect(11, 5 + up, 7, 1, C.hairLight);
  f.rect(10, 6 + up, 4, 1, C.hairLight);
  [11, 19].forEach((x) => {
    f.rect(x, 13 + up, 2, 4, C.eye);
    f.set(x, 13 + up, C.white);
  });
  f.rect(9, 17 + up, 2, 1, C.blush);
  f.rect(21, 17 + up, 2, 1, C.blush);
  f.rect(15, 18 + up, 2, 1, C.skinDark);
  f.save();
}

/** 단발머리 바탕 */
function head(f, up) {
  f.round(6, 3 + up, 20, 19, C.hair, [5, 3, 2, 1, 1]);
}

const tone = (near) => (near ? [C.jeans, C.shoe] : [C.jeansDark, C.shoeDark]);

function side(step) {
  const f = frame(step, 1);
  const up = step ? -1 : 0;
  if (step === 0) {
    leg(f, 14, 33, 10, 1);
  } else {
    // 먼 쪽 다리를 어둡게 먼저 그리고, 가까운 쪽 다리를 그 위에 그린다.
    const stretch = (toX, y, jeans, shoe) => {
      for (let j = 0; j < 7; j++) {
        f.rect(14 + Math.round((j * (toX - 14)) / 7), 34 + j, 4, 1, jeans);
      }
      const width = toX > 14 ? 6 : 4;
      const x = toX > 14 ? toX : toX - 1;
      f.rect(x, y, width, 3, shoe);
      f.rect(x, y + 2, width, 1, C.shoeDark);
    };
    const foreIsNear = step === 1;
    f.rect(12, 32, 8, 3, C.jeans);
    const legs = [
      () => stretch(18, 41, ...tone(foreIsNear)),
      () => stretch(8, 40, ...tone(!foreIsNear)),
    ];
    (foreIsNear ? legs.reverse() : legs).forEach((draw) => draw());
  }
  shirt(f, 12, 22 + up, 9, 11);
  for (let i = 0; i < 7; i++) f.rect(18 - i, 22 + i + up, 2, 1, C.bag);
  f.rect(9, 28 + up, 5, 5, C.bag);
  f.rect(9, 32 + up, 5, 1, C.bagDark);

  // 팔: 서 있으면 아래로, 걸을 때는 앞뒤로 흔든다.
  const dx = [0, 1, -1][step];
  for (let j = 0; j < 9; j++) {
    const x = 15 + Math.round((dx * j) / 2);
    f.rect(x - 1, 24 + j + up, 5, 1, C.line);
    f.rect(x, 24 + j + up, 3, 1, j < 4 ? (j === 2 ? C.stripe : C.white) : C.skin);
  }
  f.rect(15 + dx * 4, 33 + up, 3, 1, C.line);

  head(f, up);
  f.round(14, 9 + up, 11, 12, C.skin, [1, 0]);
  f.set(25, 15 + up, C.skin);
  f.set(25, 16 + up, C.skin);
  // 옆머리와 귀 앞머리
  f.rect(12, 7 + up, 13, 3, C.hair);
  f.rect(20, 10 + up, 4, 1, C.hair);
  f.rect(13, 10 + up, 3, 8, C.hair);
  f.rect(16, 10 + up, 1, 4, C.hair);
  f.rect(10, 5 + up, 8, 1, C.hairLight);
  f.rect(9, 6 + up, 4, 1, C.hairLight);
  f.rect(8, 15 + up, 1, 5, C.hairDark);
  f.rect(11, 13 + up, 1, 7, C.hairDark);
  f.rect(20, 13 + up, 2, 4, C.eye);
  f.set(21, 13 + up, C.white);
  f.rect(18, 17 + up, 2, 1, C.blush);
  f.rect(22, 18 + up, 2, 1, C.skinDark);
  f.save();
}

function back(step) {
  const f = frame(step, 2);
  const up = step ? -1 : 0;
  leg(f, 11, 33 + up, step === 1 ? 7 : 10 - up);
  leg(f, 17, 33 + up, step === 2 ? 7 : 10 - up);
  f.rect(15, 34 + up, 2, 8, C.line);

  const swing = [0, 1, -1][step];
  [
    [7, -swing],
    [22, swing],
  ].forEach(([x, s]) => {
    f.rect(x, 23 + up, 3, 5, C.white);
    f.rect(x, 25 + up, 3, 1, C.stripe);
    f.rect(x, 28 + up, 3, 4 + s, C.skin);
  });
  shirt(f, 11, 22 + up, 10, 11);
  f.rect(10, 23 + up, 1, 9, C.line);
  f.rect(21, 23 + up, 1, 9, C.line);
  for (let i = 0; i < 8; i++) f.rect(18 - i, 22 + i + up, 2, 1, C.bag);
  f.rect(9, 29 + up, 5, 5, C.bag);
  f.rect(9, 33 + up, 5, 1, C.bagDark);

  head(f, up);
  f.rect(11, 5 + up, 8, 1, C.hairLight);
  f.rect(9, 6 + up, 6, 1, C.hairLight);
  f.rect(8, 8 + up, 3, 1, C.hairLight);
  [
    [10, 14, 6],
    [15, 12, 9],
    [20, 14, 6],
  ].forEach(([x, y, h]) => f.rect(x, y + up, 1, h, C.hairDark));
  f.rect(9, 20 + up, 14, 1, C.hairDark);
  f.save();
}

for (let step = 0; step < COLS; step++) {
  front(step);
  side(step);
  back(step);
}

writePng(OUT, W, H, px);
