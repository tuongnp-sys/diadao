import Phaser from 'phaser';

type TextStyle = Phaser.Types.GameObjects.Text.TextStyle;

/** Single UI font — optimized for Vietnamese diacritics */
export const FONT_FAMILY = 'Be Vietnam Pro';

const base = { fontFamily: FONT_FAMILY } as const;

/** Typography scale — use via textStyle() */
export const TYPE = {
  display: { ...base, fontSize: '56px', fontStyle: 'bold' },
  displaySm: { ...base, fontSize: '44px', fontStyle: 'bold' },
  h1: { ...base, fontSize: '22px', fontStyle: 'bold' },
  h2: { ...base, fontSize: '18px', fontStyle: 'bold' },
  body: { ...base, fontSize: '16px' },
  bodySm: { ...base, fontSize: '14px' },
  caption: { ...base, fontSize: '13px' },
  label: { ...base, fontSize: '12px', fontStyle: 'bold' },
  button: { ...base, fontSize: '20px', fontStyle: 'bold' },
  stars: { ...base, fontSize: '36px' },
} as const satisfies Record<string, TextStyle>;

export type TextRole = keyof typeof TYPE;

export function textStyle(role: TextRole, extra?: TextStyle): TextStyle {
  return { ...TYPE[role], ...extra };
}

const WEIGHTS = [400, 600, 700] as const;

/** Call from BootScene before any text renders */
export async function loadGameFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.load) return;
  await Promise.all(
    WEIGHTS.map((w) => document.fonts.load(`${w} 16px "${FONT_FAMILY}"`))
  );
  await document.fonts.ready;
}
