import { BIKES } from '../data/motorcycles';
import { ACHIEVEMENTS } from '../data/achievements';

export const SAVE_KEY = 'retro-rush-save';
export const SAVE_VERSION = 2;
export interface SaveData {
  version: number; name: string; coins: number; selected: string; unlocked: string[]; colors: Record<string, string>;
  cleared: Record<string, number>;           // raceId -> best finishing position
  championships: string[];
  bestTimes: Record<string, number>;         // raceId / trackId -> seconds
  medals: Record<string, 'gold' | 'silver' | 'bronze'>;
  endless: { distance: number; coins: number };
  achievements: string[]; envs: string[]; pickups: number;
}
export const defaultSave = (): SaveData => ({
  version: SAVE_VERSION, name: 'Rider', coins: 0, selected: 'street', unlocked: ['street'], colors: {}, cleared: {}, championships: [],
  bestTimes: {}, medals: {}, endless: { distance: 0, coins: 0 }, achievements: [], envs: [], pickups: 0,
});

const num = (v: unknown, d = 0) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d);
const strs = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);
function record<T>(v: unknown, ok: (x: unknown) => x is T): Record<string, T> {
  const out: Record<string, T> = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) if (ok(x)) out[k] = x;
  return out;
}
const isNum = (x: unknown): x is number => typeof x === 'number' && isFinite(x) && x >= 0;
const isColor = (x: unknown): x is string => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
const isMedal = (x: unknown): x is 'gold' => x === 'gold' || x === 'silver' || x === 'bronze';

/** Turn anything found in storage into a valid save. Also migrates older versions. */
export function sanitize(raw: unknown): SaveData {
  const d = defaultSave();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, any>;
  if (r.version > SAVE_VERSION) return d;
  const ids = BIKES.map((b) => b.id);
  const unlocked = [...new Set(['street', ...strs(r.unlocked).filter((i) => ids.includes(i))])];
  return {
    version: SAVE_VERSION,
    name: typeof r.name === 'string' && r.name.trim() ? r.name.slice(0, 16) : d.name,
    coins: Math.floor(num(r.coins)),
    selected: unlocked.includes(r.selected) ? r.selected : 'street',
    unlocked,
    colors: record(r.colors, isColor),
    cleared: record(r.cleared, isNum),
    championships: strs(r.championships),
    bestTimes: record(r.bestTimes, isNum),
    medals: record(r.medals, isMedal),
    endless: { distance: num(r.endless?.distance), coins: num(r.endless?.coins) },
    achievements: strs(r.achievements).filter((a) => ACHIEVEMENTS.some((x) => x.id === a)),
    envs: strs(r.envs),
    pickups: num(r.pickups),
  };
}
export function loadJSON(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
}
export function storeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or quota: keep playing */ }
}
