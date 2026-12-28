import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './constants';
import { LoadingScene } from './scenes/LoadingScene';
import { ParkScene } from './scenes/ParkScene';

export function createGame(parent: string): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#1b1f16',
    // 픽셀아트가 뭉개지지 않게 확대할 때 보간하지 않는다.
    pixelArt: true,
    scale: {
      // 2배, 3배처럼 정수배로만 확대해야 픽셀 크기가 고르게 유지된다.
      mode: Phaser.Scale.NONE,
      zoom: Phaser.Scale.MAX_ZOOM,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // 위에서 내려다보는 게임이라 중력은 쓰지 않는다.
    // 주사율이 높은 화면에서도 끊겨 보이지 않게 화면을 그릴 때마다 위치를 계산한다.
    physics: { default: 'arcade', arcade: { fixedStep: false } },
    scene: [LoadingScene, ParkScene],
  });

  const fitZoom = () => game.scale.setZoom(game.scale.getMaxZoom());
  window.addEventListener('resize', fitZoom);
  game.events.once(Phaser.Core.Events.DESTROY, () => window.removeEventListener('resize', fitZoom));

  return game;
}
