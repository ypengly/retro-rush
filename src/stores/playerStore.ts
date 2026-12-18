import { create } from 'zustand';
import type { RaceConfig, RaceResult } from '../types';
import { getBike } from '../data/motorcycles';
import { CHAMPIONSHIPS } from '../data/championships';
import { championshipDone } from '../game/modes/CareerMode';
import { calcRewards, type RewardLine } from '../game/systems/RewardSystem';
import { earnedAchievements } from '../game/systems/ScoreSystem';
import { loadJSON, sanitize, storeJSON, defaultSave, SAVE_KEY, type SaveData } from './save';

export interface Outcome { lines: RewardLine[]; total: number; newBest: boolean; best: number | null; unlocks: string[]; achievements: string[]; }
interface PlayerStore extends SaveData {
  setName(n: string): void;
  select(id: string): void;
  buy(id: string): boolean;
  paint(id: string, color: string): void;
  unlockAchievement(id: string): boolean;
  applyResult(r: RaceResult, cfg: RaceConfig): Outcome;
  reset(): void;
}
const pickSave = (s: PlayerStore): SaveData => {
  const out = {} as any;
  for (const k of Object.keys(defaultSave())) out[k] = (s as any)[k];
  return out;
};

export const usePlayer = create<PlayerStore>((set, get) => {
  const commit = (patch: Partial<SaveData>) => { set(patch); storeJSON(SAVE_KEY, pickSave(get())); };
  return {
    ...sanitize(loadJSON(SAVE_KEY)),
    setName: (name) => commit({ name: name.slice(0, 16) }),
    select: (id) => { if (get().unlocked.includes(id)) commit({ selected: id }); },
    buy: (id) => {
      const s = get(), bike = getBike(id);
      if (bike.id !== id || s.unlocked.includes(id) || s.coins < bike.price) return false;
      commit({ coins: s.coins - bike.price, unlocked: [...s.unlocked, id], selected: id });
      return true;
    },
    paint: (id, color) => commit({ colors: { ...get().colors, [id]: color } }),
    unlockAchievement: (id) => {
      if (get().achievements.includes(id)) return false;
      commit({ achievements: [...get().achievements, id] });
      return true;
    },
    applyResult: (r, cfg) => {
      const s = get();
      const key = r.raceId ?? r.trackId;
      const firstClear = !!r.raceId && !(s.cleared[r.raceId] <= 3);
      const cleared = { ...s.cleared };
      if (r.raceId && r.finished) cleared[r.raceId] = Math.min(cleared[r.raceId] ?? 99, r.position);

      let champBonus = 0;
      const championships = [...s.championships];
      const unlocks: string[] = [];
      CHAMPIONSHIPS.forEach((c, i) => {
        if (!championships.includes(c.id) && championshipDone(i, cleared)) {
          championships.push(c.id); champBonus += c.bonus;
          unlocks.push(CHAMPIONSHIPS[i + 1] ? `Championship unlocked: ${CHAMPIONSHIPS[i + 1].name}` : 'You are a Highway Legend!');
        }
      });
      const { lines, total } = calcRewards(r, cfg.rewardScale, firstClear, champBonus);

      const bestTimes = { ...s.bestTimes };
      let newBest = false;
      if (key && r.finished && (bestTimes[key] === undefined || r.time < bestTimes[key])) { bestTimes[key] = r.time; newBest = true; }
      const medals = { ...s.medals };
      const rank = { bronze: 1, silver: 2, gold: 3 };
      if (r.trackId && r.medal && rank[r.medal] > (medals[r.trackId] ? rank[medals[r.trackId]] : 0)) medals[r.trackId] = r.medal;
      const endless = { ...s.endless };
      if (r.mode === 'endless') {
        if (r.distance > endless.distance) { endless.distance = r.distance; newBest = true; }
        endless.coins = Math.max(endless.coins, r.coins);
      }
      const coins = s.coins + total;
      const pickups = s.pickups + r.coins;
      const envs = [...new Set([...s.envs, r.env])];
      const got = earnedAchievements(r, { pickups, envs, championships: championships.length }).filter((a) => !s.achievements.includes(a));
      // tell the player when a new bike comes within reach
      for (const id of ['phantom', 'thunder', 'night', 'velocity', 'desert', 'shadow', 'legend']) {
        const b = getBike(id);
        if (!s.unlocked.includes(id) && s.coins < b.price && coins >= b.price) unlocks.push(`You can now afford the ${b.name}`);
      }
      commit({ coins, cleared, championships, bestTimes, medals, endless, pickups, envs, achievements: [...s.achievements, ...got] });
      return { lines, total, newBest, best: r.mode === 'endless' ? endless.distance : key ? bestTimes[key] ?? null : null, unlocks, achievements: got };
    },
    reset: () => commit(defaultSave()),
  };
});
