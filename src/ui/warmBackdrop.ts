import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_UI } from '../config';

/** Nền gradient ấm cho menu / result — thay nền đen buồn. */
export function addWarmBackdrop(scene: Phaser.Scene, depth = 0): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth);
  g.fillGradientStyle(SCENE_UI.bgTop, SCENE_UI.bgTop, SCENE_UI.bgBottom, SCENE_UI.bgBottom, 1);
  g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  return g;
}

/** Panel kem ở giữa màn (result, intro). */
export function addWarmPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  depth = 1
): Phaser.GameObjects.Rectangle {
  return scene.add
    .rectangle(x, y, w, h, SCENE_UI.card, 0.92)
    .setStrokeStyle(3, SCENE_UI.cardStroke)
    .setDepth(depth);
}
