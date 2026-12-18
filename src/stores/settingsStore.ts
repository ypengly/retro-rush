import { create } from 'zustand';
import type { Quality } from '../types';
import { loadJSON, storeJSON } from './save';
import { clamp } from '../utils/math';

export type Action = 'accelerate' | 'brake' | 'left' | 'right' | 'boost' | 'pause' | 'restart';
export const DEFAULT_KEYS: Record<Action, string[]> = {
  accelerate: ['KeyW', 'ArrowUp'], brake: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  boost: ['ShiftLeft', 'ShiftRight'], pause: ['Escape'], restart: ['KeyR'],
};
export interface Settings {
  master: number; music: number; sfx: number; quality: Quality; cameraSens: number; steerSens: number;
  autoThrottle: boolean; swapTouch: boolean; language: 'en'; keys: Record<Action, string[]>;
}
const KEY = 'retro-rush-settings';
const touch = typeof window !== 'undefined' && 'matchMedia' in window && window.matchMedia('(pointer: coarse)').matches;
export const defaultSettings = (): Settings => ({
  master: 0.8, music: 0.5, sfx: 0.8, quality: touch ? 'medium' : 'high', cameraSens: 1, steerSens: 1,
  autoThrottle: false, swapTouch: false, language: 'en', keys: structuredClone(DEFAULT_KEYS),
});
export function sanitizeSettings(raw: unknown): Settings {
  const d = defaultSettings(), r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const n = (v: unknown, def: number, a: number, b: number) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : def);
  const keys = structuredClone(DEFAULT_KEYS);
  for (const a of Object.keys(keys) as Action[]) if (Array.isArray(r.keys?.[a]) && r.keys[a].every((k: unknown) => typeof k === 'string') && r.keys[a].length) keys[a] = r.keys[a];
  return {
    master: n(r.master, d.master, 0, 1), music: n(r.music, d.music, 0, 1), sfx: n(r.sfx, d.sfx, 0, 1),
    quality: ['low', 'medium', 'high'].includes(r.quality) ? r.quality : d.quality,
    cameraSens: n(r.cameraSens, 1, 0.3, 1.8), steerSens: n(r.steerSens, 1, 0.5, 1.6),
    autoThrottle: !!r.autoThrottle, swapTouch: !!r.swapTouch, language: 'en', keys,
  };
}
interface Store extends Settings { update(p: Partial<Settings>): void; bind(a: Action, code: string): void; resetKeys(): void; }
export const useSettings = create<Store>((set, get) => {
  const save = () => storeJSON(KEY, sanitizeSettings(get()));
  return {
    ...sanitizeSettings(loadJSON(KEY)),
    update: (p) => { set(p); save(); },
    bind: (action, code) => {
      const keys = structuredClone(get().keys);
      // a key drives one action only; the action it leaves keeps its other key or takes the old one
      const old = keys[action][0];
      for (const a of Object.keys(keys) as Action[]) if (a !== action && keys[a].includes(code)) {
        keys[a] = keys[a].filter((k) => k !== code);
        if (!keys[a].length) keys[a] = [old];
      }
      keys[action] = [code, ...keys[action].slice(1).filter((k) => k !== code)];
      set({ keys }); save();
    },
    resetKeys: () => { set({ keys: structuredClone(DEFAULT_KEYS) }); save(); },
  };
});
