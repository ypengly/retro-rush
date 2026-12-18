import type { RaceResult } from '../../types';
export interface RewardLine { label: string; coins: number; }
const PLACE = [300, 200, 140, 80, 50, 40];
const MEDAL = { gold: 450, silver: 280, bronze: 150 } as const;

export function calcRewards(r: RaceResult, rewardScale: number, firstClear: boolean, champBonus = 0): { lines: RewardLine[]; total: number } {
  const lines: RewardLine[] = [];
  const add = (label: string, coins: number) => { if (coins > 0) lines.push({ label, coins: Math.round(coins) }); };
  add('reward.pickups', r.coins);
  if (r.racers > 1 && r.finished) add('reward.place', (PLACE[r.position - 1] ?? 30) * rewardScale);
  if (r.mode === 'endless') add('reward.distance', r.distance / 20);
  if (r.medal) add('reward.medal', MEDAL[r.medal]);
  add('reward.nearMiss', r.nearMisses * 4);
  if (r.finished && r.crashes === 0 && r.mode !== 'endless') add('reward.clean', 100 * rewardScale);
  if (firstClear && r.finished && r.position <= 3) add('reward.first', 150 * rewardScale);
  add('reward.champion', champBonus);
  return { lines, total: lines.reduce((s, l) => s + l.coins, 0) };
}
