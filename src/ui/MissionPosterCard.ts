import Phaser from 'phaser';
import { textStyle } from './typography';

export type PosterTheme = 'dig' | 'escort' | 'door' | 'maze';

export interface MissionPosterData {
  mapId: string;
  title: string;
  tagline: string;
  hint: string;
  theme: PosterTheme;
  featured?: boolean;
}

const THEME_COLORS: Record<PosterTheme, { sky: number; ground: number; accent: number }> = {
  dig: { sky: 0x5a3828, ground: 0x8a5840, accent: 0xf0c040 },
  escort: { sky: 0x4a3828, ground: 0x6a7850, accent: 0xf08058 },
  door: { sky: 0x4a3428, ground: 0x6a8858, accent: 0xd0e878 },
  maze: { sky: 0x5a4030, ground: 0x8a6848, accent: 0x68e088 },
};

export class MissionPosterCard extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, data: MissionPosterData, onSelect: () => void) {
    super(scene, x, y);
    const w = data.featured ? 520 : 360;
    const h = data.featured ? 200 : 228;
    const textW = w - 40;
    const colors = THEME_COLORS[data.theme];

    const bg = scene.add.rectangle(0, 0, w, h, 0x4a3428).setStrokeStyle(2, 0xe8b060);
    this.add(bg);

    const art = scene.add.graphics();
    this.drawArt(art, data.theme, colors, w, h);
    this.add(art);

    const overlay = scene.add.rectangle(0, h * 0.22, w, h * 0.56, 0x3a2818, 0.22);
    this.add(overlay);

    const title = scene.add
      .text(0, -36, data.title, textStyle('h2', { color: '#e8dcc8', fontSize: '18px' }))
      .setOrigin(0.5);
    const tag = scene.add
      .text(0, -4, data.tagline, {
        ...textStyle('bodySm', { color: '#c9b896', fontSize: '14px', wordWrap: { width: textW }, align: 'center', lineSpacing: 4 }),
      })
      .setOrigin(0.5);
    const hint = scene.add
      .text(0, 38, data.hint, {
        ...textStyle('bodySm', { color: '#9a8a78', fontSize: '13px', wordWrap: { width: textW }, align: 'center', lineSpacing: 5 }),
      })
      .setOrigin(0.5);

    const play = scene.add
      .text(0, data.featured ? 72 : 88, data.featured ? '▶  Chơi mê cung' : '▶  Khám phá', {
        ...textStyle('button', {
          color: '#1a1209',
          backgroundColor: '#f0c060',
          padding: { x: 16, y: 6 },
          fontSize: '15px',
        }),
      })
      .setOrigin(0.5);

    this.add([title, tag, hint, play]);

    bg.setInteractive({ useHandCursor: true });
    play.setInteractive({ useHandCursor: true });

    const hover = () => bg.setStrokeStyle(3, 0xc9a066);
    const out = () => bg.setStrokeStyle(2, 0x4a3520);
    bg.on('pointerover', hover);
    play.on('pointerover', hover);
    bg.on('pointerout', out);
    play.on('pointerout', out);
    bg.on('pointerdown', onSelect);
    play.on('pointerdown', onSelect);

    scene.add.existing(this);
  }

  private drawArt(
    g: Phaser.GameObjects.Graphics,
    theme: PosterTheme,
    colors: { sky: number; ground: number; accent: number },
    w: number,
    h: number
  ): void {
    const top = -h / 2;
    g.fillStyle(colors.sky, 1);
    g.fillRect(-w / 2, top, w, h * 0.55);
    g.fillStyle(colors.ground, 1);
    g.fillRect(-w / 2, top + h * 0.42, w, h * 0.58);

    if (theme === 'dig') {
      g.fillStyle(colors.accent, 0.9);
      g.fillRect(-50, 8, 28, 28);
      g.fillRect(-10, 8, 28, 28);
      g.fillRect(30, 8, 28, 28);
      g.fillStyle(0x5cb870, 1);
      g.fillCircle(-30, 30, 8);
      g.lineStyle(2, 0xffe08a, 0.5);
      g.strokeCircle(-50, 22, 18);
    } else if (theme === 'maze') {
      g.lineStyle(2, colors.accent, 0.85);
      const ox = -w * 0.22;
      const oy = -h * 0.08;
      const cell = 14;
      const pattern = [
        '1111011',
        '1000001',
        '1011101',
        '1000101',
        '1110101',
        '0000101',
        '1111101',
      ];
      for (let row = 0; row < pattern.length; row++) {
        for (let col = 0; col < pattern[row]!.length; col++) {
          if (pattern[row]![col] === '1') {
            g.fillStyle(0x8a5848, 1);
            g.fillRect(ox + col * cell, oy + row * cell, cell - 2, cell - 2);
          }
        }
      }
      g.fillStyle(0x5cb870, 1);
      g.fillCircle(ox + cell * 0.5, oy + cell * 0.5, 5);
      g.fillStyle(0x70c870, 0.9);
      g.fillCircle(ox + cell * 6.2, oy + cell * 5.5, 6);
    } else if (theme === 'escort') {
      g.fillStyle(0x3a4a30, 1);
      g.fillRoundedRect(20, -8, 56, 28, 4);
      g.fillStyle(0xe8a0c0, 1);
      g.fillCircle(-20, 22, 9);
      g.fillStyle(0x5cb870, 1);
      g.fillCircle(-38, 22, 9);
      g.fillStyle(colors.accent, 0.35);
      g.fillRect(-w / 2, -h / 2 + 8, w, 14);
    } else {
      g.fillStyle(0x4a3828, 1);
      g.fillRect(-20, 10, 40, 8);
      g.fillStyle(colors.accent, 0.8);
      g.fillCircle(0, 6, 12);
      g.fillStyle(0x8a6a40, 1);
      for (let i = -1; i <= 1; i++) {
        g.fillEllipse(i * 10 - 5, 0, 8, 5);
      }
      g.lineStyle(2, 0x70c870, 0.6);
      g.strokeCircle(55, 20, 10);
    }
  }
}
