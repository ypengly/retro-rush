import type { Personality } from '../../types';
import { CFG, laneX } from '../engine/GameConfig';
import { clamp, damp } from '../../utils/math';
import type { Vehicle } from '../traffic/TrafficManager';

export const PERSONALITIES: Record<Personality, { pace: number; look: number; agility: number; mistakeEvery: number; aggression: number }> = {
  beginner: { pace: 0.91, look: 35, agility: 5, mistakeEvery: 7, aggression: 0 },
  balanced: { pace: 0.98, look: 55, agility: 7, mistakeEvery: 13, aggression: 0.2 },
  aggressive: { pace: 1.02, look: 45, agility: 9.5, mistakeEvery: 10, aggression: 1 },
  expert: { pace: 1.06, look: 80, agility: 10.5, mistakeEvery: 30, aggression: 0.35 },
};
const NAMES = ['Ace', 'Viper', 'Dusty', 'Nova', 'Blaze', 'Kit', 'Rex', 'Juno'];

export interface Racer {
  name: string; personality: Personality; color: number; s: number; x: number; v: number; vx: number; lean: number;
  lane: number; decide: number; mistake: number; nextMistake: number; stun: number; finishTime: number; len: number; wid: number;
}
export function newRacer(i: number, personality: Personality, s: number, x: number, rand: () => number): Racer {
  return { name: NAMES[i % NAMES.length], personality, color: i % 6, s, x, v: 0, vx: 0, lean: 0, lane: clamp(Math.floor((x + CFG.roadHalf) / CFG.laneWidth), 0, 3), decide: rand(), mistake: 0, nextMistake: PERSONALITIES[personality].mistakeEvery * (0.5 + rand()), stun: 0, finishTime: Infinity, len: 2.2, wid: 0.9 };
}

/** Distance to the first vehicle ahead in a lane. */
export function clearAhead(lane: number, s: number, traffic: Vehicle[]): { gap: number; v: number } {
  let gap = 999, v = 999;
  for (const t of traffic) {
    if (!t.active || t.lane !== lane) continue;
    const d = t.s - s - t.len / 2;
    if (d > -t.len - 1 && d < gap) { gap = d; v = t.v; }
  }
  return { gap, v };
}

export function stepRacer(r: Racer, dt: number, traffic: Vehicle[], player: { s: number; x: number }, baseSpeed: number, rand: () => number) {
  const p = PERSONALITIES[r.personality];
  if ((r.nextMistake -= dt) <= 0) { r.mistake = 0.9; r.nextMistake = p.mistakeEvery * (0.6 + rand()); }
  r.mistake = Math.max(0, r.mistake - dt);
  r.stun = Math.max(0, r.stun - dt);

  r.decide -= dt;
  const here = clearAhead(r.lane, r.s, traffic);
  if (r.mistake <= 0 && (r.decide <= 0 || here.gap < p.look * 0.5)) {
    r.decide = 0.35;
    let best = r.lane, bestScore = -Infinity;
    for (let l = Math.max(0, r.lane - 1); l <= Math.min(3, r.lane + 1); l++) {
      let score = Math.min(clearAhead(l, r.s, traffic).gap, p.look) - (l === r.lane ? 0 : 4);
      // aggressive riders cut across the player when just ahead
      const lead = r.s - player.s;
      if (lead > 4 && lead < 25 && Math.abs(laneX(l) - player.x) < 2) score += 12 * p.aggression;
      if (score > bestScore) { bestScore = score; best = l; }
    }
    r.lane = best;
  }

  // gentle rubber band keeps the race close without deciding it
  const gapToPlayer = r.s - player.s;
  const band = 1 - clamp(gapToPlayer / 1500, -0.07, 0.09);
  let target = baseSpeed * p.pace * band;
  if (r.mistake > 0) target *= 0.82;
  if (r.stun > 0) target *= 0.45;
  const ahead = clearAhead(r.lane, r.s, traffic);
  if (r.mistake <= 0 && ahead.gap < 14) target = Math.min(target, ahead.v * 0.98);
  r.v = r.v < target ? Math.min(target, r.v + (10 + p.agility * 0.4) * dt) : Math.max(target, r.v - 22 * dt);

  const wantVx = clamp((laneX(r.lane) - r.x) * 3, -p.agility, p.agility) * clamp(r.v / 15, 0, 1);
  r.vx = damp(r.vx, wantVx, 10, dt);
  r.x += r.vx * dt;
  r.lean = damp(r.lean, clamp(r.vx / 14, -0.5, 0.5), 9, dt);
  r.s += r.v * dt;
}
