import Phaser from 'phaser';
import { dogName } from '@mangkkoland/shared';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { preloadPlayer } from '../entities/Player';
import { PIXEL_FONT } from '../fonts';
import { preloadParkMap } from '../maps/parkMap';

const BAR_WIDTH = 160;

/** 게임에 필요한 에셋을 미리 불러오는 씬. 끝나면 공원으로 넘어간다. */
export class LoadingScene extends Phaser.Scene {
  constructor() {
    super('LoadingScene');
  }

  preload() {
    const centerX = GAME_WIDTH / 2;
    const centerY = GAME_HEIGHT / 2;

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x7cb342).setOrigin(0);
    this.add
      .text(centerX, centerY - 12, '망꼬랜드', {
        fontFamily: PIXEL_FONT,
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#33691e',
        strokeThickness: 8,
      })
      .setOrigin(0.5);
    const message = this.add
      .text(centerX, centerY + 30, `${dogName(0)}이 산책 준비 중…`, {
        fontFamily: PIXEL_FONT,
        fontSize: '12px',
        color: '#f1f8e9',
      })
      .setOrigin(0.5);

    const barLeft = centerX - BAR_WIDTH / 2;
    this.add.rectangle(barLeft, centerY + 52, BAR_WIDTH, 6, 0x33691e).setOrigin(0, 0.5);
    const bar = this.add.rectangle(barLeft, centerY + 52, 1, 6, 0xffffff).setOrigin(0, 0.5);

    this.load.on('progress', (ratio: number) => bar.setSize(Math.max(1, BAR_WIDTH * ratio), 6));
    this.load.on('loaderror', () => message.setText('불러오지 못했어요. 새로고침해 주세요.'));

    preloadParkMap(this);
    preloadPlayer(this);
  }

  create() {
    // 하나라도 못 불러왔으면 안내 문구를 보여준 채 멈춘다.
    if (this.load.totalFailed > 0) return;
    this.scene.start('ParkScene');
  }
}
