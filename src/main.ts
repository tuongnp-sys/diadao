import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { initI18n } from './i18n';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { SimulationMenuScene } from './scenes/SimulationMenuScene';
import { BattleMenuScene } from './scenes/BattleMenuScene';
import { GameScene } from './scenes/GameScene';
import { ResultScene } from './scenes/ResultScene';
import './styles/history-panel.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#3a2818',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, SimulationMenuScene, BattleMenuScene, GameScene, ResultScene],
};

const game = new Phaser.Game(config);
initI18n(game);

export default game;
