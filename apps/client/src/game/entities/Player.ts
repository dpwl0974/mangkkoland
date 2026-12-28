import Phaser from 'phaser';
import { DEPTH } from '../maps/parkMap';

/** 걷는 속도 (초당 픽셀) */
const WALK_SPEED = 120;
/** 1초에 넘기는 걷기 그림 수 */
const WALK_FPS = 8;
const TEXTURE_KEY = 'player';
const WIDTH = 32;
const HEIGHT = 48;

/** 스프라이트시트의 줄 순서. 왼쪽은 옆모습을 뒤집어 쓴다. */
const ROWS = { down: 0, side: 1, up: 2 } as const;
const COLUMNS = 3;

type Look = keyof typeof ROWS;

const animKey = (look: Look) => `player-walk-${look}`;

export function preloadPlayer(scene: Phaser.Scene) {
  scene.load.spritesheet(TEXTURE_KEY, 'assets/sprites/player.png', {
    frameWidth: WIDTH,
    frameHeight: HEIGHT,
  });
}

/** 사용자가 조종하는 사람. 좌표는 발끝 기준이다. */
export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  private look: Look = 'down';

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEY);
    createWalkAnims(scene);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1).setDepth(DEPTH.character).setCollideWorldBounds(true);
    // 발 주변만 부딪히게 해서 나무나 벤치 뒤로 자연스럽게 지나간다.
    this.body.setSize(16, 10).setOffset((WIDTH - 16) / 2, HEIGHT - 10);
  }

  /** 길이가 1 이하인 방향으로 걷는다. */
  walk(direction: Phaser.Math.Vector2) {
    this.setVelocity(direction.x * WALK_SPEED, direction.y * WALK_SPEED);

    if (direction.lengthSq() === 0) {
      this.anims.stop();
      this.setFrame(ROWS[this.look] * COLUMNS);
      return;
    }

    // 대각선으로 걸을 때는 옆모습을 보여준다.
    if (direction.x !== 0) {
      this.look = 'side';
      this.setFlipX(direction.x < 0);
    } else {
      this.look = direction.y < 0 ? 'up' : 'down';
      this.setFlipX(false);
    }
    this.play(animKey(this.look), true);
  }
}

/** 방향마다 왼발 → 서기 → 오른발 → 서기를 반복하는 애니메이션을 만든다. */
function createWalkAnims(scene: Phaser.Scene) {
  for (const look of Object.keys(ROWS) as Look[]) {
    if (scene.anims.exists(animKey(look))) continue;
    const first = ROWS[look] * COLUMNS;
    scene.anims.create({
      key: animKey(look),
      frames: scene.anims.generateFrameNumbers(TEXTURE_KEY, {
        frames: [first + 1, first, first + 2, first],
      }),
      frameRate: WALK_FPS,
      repeat: -1,
    });
  }
}
