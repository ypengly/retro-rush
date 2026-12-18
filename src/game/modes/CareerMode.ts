import { CHAMPIONSHIPS } from '../../data/championships';
import type { RaceConfig } from '../../types';
/** A race counts as cleared with a top-3 finish. */
export const championshipDone = (i: number, cleared: Record<string, number>) => CHAMPIONSHIPS[i].races.every((r) => cleared[r.raceId!] <= 3);
export const championshipUnlocked = (i: number, cleared: Record<string, number>) => i === 0 || championshipDone(i - 1, cleared);
export function raceUnlocked(c: number, r: number, cleared: Record<string, number>) {
  return championshipUnlocked(c, cleared) && (r === 0 || cleared[CHAMPIONSHIPS[c].races[r - 1].raceId!] <= 3);
}
export function nextRace(raceId: string, cleared: Record<string, number>): RaceConfig | null {
  for (let c = 0; c < CHAMPIONSHIPS.length; c++) {
    const r = CHAMPIONSHIPS[c].races.findIndex((x) => x.raceId === raceId);
    if (r < 0) continue;
    const [nc, nr] = r + 1 < CHAMPIONSHIPS[c].races.length ? [c, r + 1] : [c + 1, 0];
    return nc < CHAMPIONSHIPS.length && raceUnlocked(nc, nr, cleared) ? CHAMPIONSHIPS[nc].races[nr] : null;
  }
  return null;
}
