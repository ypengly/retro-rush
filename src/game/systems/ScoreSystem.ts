import type { RaceResult } from '../../types';
export interface LifetimeStats { pickups: number; envs: string[]; championships: number; }
/** Achievement ids earned by this result, given totals that already include it. */
export function earnedAchievements(r: RaceResult, life: LifetimeStats): string[] {
  const out: string[] = [];
  if (r.finished && r.mode !== 'endless') out.push('firstRace');
  if (r.finished && r.racers > 1 && r.position === 1) out.push('firstWin');
  if (life.envs.length >= 6) out.push('explorer');
  if (r.topSpeed >= 250) out.push('speedDemon');
  if (life.pickups >= 500) out.push('collector');
  if (r.medal === 'gold') out.push('perfectTrial');
  if (life.championships > 0) out.push('champion');
  if (r.mode === 'endless' && r.distance >= 5000) out.push('survivor');
  return out;
}
