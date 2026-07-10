import Phaser from 'phaser';
import facts from '../data/facts.json';
import dialogue from '../data/dialogue.json';
import playDialogue from '../data/play/dialogue.json';
import ch1_1 from '../maps/ch1-1.json';
import ch1_2 from '../maps/ch1-2.json';
import ch1_3 from '../maps/ch1-3.json';
import { loadGameFonts } from '../ui/typography';
import type { FactCard, GameMapData } from '../types';

const MAPS: Record<string, GameMapData> = {
  'ch1-1': ch1_1 as unknown as GameMapData,
  'ch1-2': ch1_2 as unknown as GameMapData,
  'ch1-3': ch1_3 as unknown as GameMapData,
};

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    void this.boot();
  }

  private async boot(): Promise<void> {
    await loadGameFonts();

    for (const [id, data] of Object.entries(MAPS)) {
      if (!this.cache.json.exists(`map-${id}`)) {
        this.cache.json.add(`map-${id}`, data);
      }
    }
    if (!this.cache.json.exists('facts')) {
      this.cache.json.add('facts', facts as FactCard[]);
    }
    if (!this.cache.json.exists('dialogue')) {
      this.cache.json.add('dialogue', dialogue);
    }
    if (!this.cache.json.exists('play-dialogue')) {
      this.cache.json.add('play-dialogue', playDialogue);
    }

    this.scene.start('MenuScene');
  }
}
