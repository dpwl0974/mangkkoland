import Phaser from 'phaser';

const MAP_KEY = 'park-map';
const TILES_KEY = 'park-tiles';

/** 화면에 그리는 순서. 캐릭터는 ground·decor보다 위, above보다 아래에 둔다. */
export const DEPTH = {
  ground: 0,
  decor: 1,
  character: 10,
  above: 20,
  hud: 100,
} as const;

export interface ParkMap {
  width: number;
  height: number;
  /** 시작 위치 (픽셀) */
  spawn: Phaser.Math.Vector2;
  /** 캐릭터가 부딪히는 레이어. `physics.add.collider`에 넘겨 쓴다. */
  solidLayers: Phaser.Tilemaps.TilemapLayer[];
}

export function preloadParkMap(scene: Phaser.Scene) {
  scene.load.image(TILES_KEY, 'assets/tiles/park.png');
  scene.load.tilemapTiledJSON(MAP_KEY, 'assets/maps/park.tmj');
}

/** Tiled로 만든 공원 맵을 씬에 그리고, 지나갈 수 없는 타일에 충돌을 켠다. */
export function createParkMap(scene: Phaser.Scene): ParkMap {
  const map = scene.make.tilemap({ key: MAP_KEY });
  const tileset = map.addTilesetImage('park', TILES_KEY);
  if (!tileset) throw new Error('공원 맵에서 park 타일셋을 찾지 못했습니다.');

  const createLayer = (name: 'ground' | 'decor' | 'above') =>
    (map.createLayer(name, tileset) as Phaser.Tilemaps.TilemapLayer).setDepth(DEPTH[name]);

  const solidLayers = [createLayer('ground'), createLayer('decor')];
  // 어떤 타일이 막히는지는 코드가 아니라 Tiled의 collides 속성으로 정한다.
  solidLayers.forEach((layer) => layer.setCollisionByProperty({ collides: true }));
  createLayer('above');

  const spawn = map.getObjectLayer('points')?.objects.find((point) => point.type === 'spawn');

  return {
    width: map.widthInPixels,
    height: map.heightInPixels,
    spawn: new Phaser.Math.Vector2(
      spawn?.x ?? map.widthInPixels / 2,
      spawn?.y ?? map.heightInPixels / 2,
    ),
    solidLayers,
  };
}
