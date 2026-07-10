import Phaser from 'phaser';
import { en } from './locales/en';
import { vi } from './locales/vi';
import type { Lang } from './types';

const STORAGE_KEY = 'diadao-lang';
export const LANG_CHANGED = 'lang-changed';

let currentLang: Lang = 'vi';
let game: Phaser.Game | null = null;

function readStoredLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    /* ignore */
  }
  return 'vi';
}

export function initI18n(phaserGame: Phaser.Game): void {
  game = phaserGame;
  currentLang = readStoredLang();
  phaserGame.registry.set('lang', currentLang);
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'vi';
}

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang): void {
  if (lang === currentLang) return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  game?.registry.set('lang', lang);
  document.documentElement.lang = lang === 'en' ? 'en' : 'vi';
  game?.events.emit(LANG_CHANGED, lang);
  window.dispatchEvent(new CustomEvent(LANG_CHANGED, { detail: lang }));
}

function lookup(table: Record<string, string>, fallback: Record<string, string>, key: string): string {
  return table[key] ?? fallback[key] ?? key;
}

function interpolate(str: string, vars?: Record<string, string | number>): string {
  if (!vars) return str;
  let out = str;
  for (const [k, v] of Object.entries(vars)) {
    out = out.split(`{${k}}`).join(String(v));
  }
  return out;
}

export function tLang(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const table = lang === 'en' ? en : vi;
  const fallback = lang === 'en' ? vi : en;
  return interpolate(lookup(table, fallback, key), vars);
}

export function t(key: string, vars?: Record<string, string | number>): string {
  return tLang(currentLang, key, vars);
}

/** Restart scene when language changes (call once in create). */
export function bindLangRefresh(scene: Phaser.Scene): void {
  const handler = () => scene.scene.restart();
  scene.game.events.on(LANG_CHANGED, handler);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.game.events.off(LANG_CHANGED, handler);
  });
}

export function missionLabel(mapId: string): string {
  return t(`mission.${mapId}.label`) || mapId;
}

export function missionHint(mapId: string): string {
  return t(`mission.${mapId}.hint`) || '';
}

export function missionTagline(mapId: string): string {
  return t(`mission.${mapId}.tagline`) || '';
}
