import Phaser from 'phaser';

/** 방향키와 WASD를 이동 방향으로 바꾼다. */
export class KeyboardInput {
  private readonly keys;

  constructor(keyboard: Phaser.Input.Keyboard.KeyboardPlugin) {
    const { W, A, S, D, UP, LEFT, DOWN, RIGHT } = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: [keyboard.addKey(W), keyboard.addKey(UP)],
      left: [keyboard.addKey(A), keyboard.addKey(LEFT)],
      down: [keyboard.addKey(S), keyboard.addKey(DOWN)],
      right: [keyboard.addKey(D), keyboard.addKey(RIGHT)],
    };
  }

  /** 누르고 있는 방향. 멈춰 있으면 (0, 0), 대각선도 길이는 1이다. */
  direction(): Phaser.Math.Vector2 {
    const { up, left, down, right } = this.keys;
    const held = (keys: Phaser.Input.Keyboard.Key[]) => (keys.some((key) => key.isDown) ? 1 : 0);
    return new Phaser.Math.Vector2(held(right) - held(left), held(down) - held(up)).normalize();
  }
}
