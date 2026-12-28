import Phaser from 'phaser';
import { DEPTH } from '../maps/parkMap';

/** 걷는 속도 (초당 픽셀) */
const WALK_SPEED = 120;
const WIDTH = 32;
const HEIGHT = 48;
const TEXTURE_KEY = 'player-placeholder';

/** 사용자가 조종하는 사람. 좌표는 발끝 기준이다. */
export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    createPlaceholder(scene);
    super(scene, x, y, TEXTURE_KEY);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1).setDepth(DEPTH.character).setCollideWorldBounds(true);
    // 발 주변만 부딪히게 해서 나무나 벤치 뒤로 자연스럽게 지나간다.
    this.body.setSize(16, 10).setOffset((WIDTH - 16) / 2, HEIGHT - 10);
  }

  /** 길이가 1 이하인 방향으로 걷는다. */
  walk(direction: Phaser.Math.Vector2) {
    this.setVelocity(direction.x * WALK_SPEED, direction.y * WALK_SPEED);
  }
}

/** #20에서 스프라이트가 나오기 전까지 쓰는 임시 모습 */
function createPlaceholder(scene: Phaser.Scene) {
  if (scene.textures.exists(TEXTURE_KEY)) return;
  scene.make
    .graphics()
    .fillStyle(0x24512f, 0.3)
    .fillEllipse(WIDTH / 2, HEIGHT - 4, 24, 8)
    .fillStyle(0x3b2418)
    .fillRect(8, 20, 16, 26)
    .fillCircle(WIDTH / 2, 13, 10)
    .fillStyle(0x5b8def)
    .fillRect(9, 21, 14, 24)
    .fillStyle(0xffd9b8)
    .fillCircle(WIDTH / 2, 13, 9)
    .generateTexture(TEXTURE_KEY, WIDTH, HEIGHT)
    .destroy();
}
