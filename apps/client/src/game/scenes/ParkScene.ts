import Phaser from 'phaser';
import { checkHealth } from '../../api';
import { GAME_HEIGHT } from '../constants';
import { Player } from '../entities/Player';
import { EventBus } from '../EventBus';
import { PIXEL_FONT } from '../fonts';
import { KeyboardInput } from '../input/KeyboardInput';
import { createParkMap, DEPTH } from '../maps/parkMap';

/** 산책 공원 씬 */
export class ParkScene extends Phaser.Scene {
  private player!: Player;
  private keyboard!: KeyboardInput;

  constructor() {
    super('ParkScene');
  }

  create() {
    const { width, height, spawn, solidLayers } = createParkMap(this);

    // 캐릭터와 카메라가 맵 밖으로 나가지 않게 한다.
    this.physics.world.setBounds(0, 0, width, height);

    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player, solidLayers);
    this.keyboard = new KeyboardInput(this.input.keyboard!);

    // 카메라가 늦게 따라오면(lerp) 반올림이 어긋나 캐릭터가 떨려 보이므로 딱 붙여서 따라간다.
    this.cameras.main
      .setBounds(0, 0, width, height)
      .startFollow(this.player, true, 1, 1, 0, 24)
      .fadeIn(300);

    this.addServerStatus();
    EventBus.emit('current-scene-ready', this);
  }

  override update() {
    this.player.walk(this.keyboard.direction());
  }

  private addServerStatus() {
    const status = this.add
      .text(8, GAME_HEIGHT - 20, '서버 확인 중…', {
        fontFamily: PIXEL_FONT,
        fontSize: '12px',
        color: '#f1f8e9',
        stroke: '#1b1f16',
        strokeThickness: 3,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.hud);

    checkHealth().then((ok) => {
      // 응답 전에 씬이 꺼졌으면 아무것도 하지 않는다.
      if (!status.active) return;
      status.setText(ok ? '서버 연결됨' : '서버 연결 안 됨').setColor(ok ? '#e6ff9e' : '#ffcdd2');
    });
  }
}
