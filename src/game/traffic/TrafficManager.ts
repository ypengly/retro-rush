import { CFG, laneX } from '../engine/GameConfig';

export type VehicleKind = 'car' | 'truck' | 'bus' | 'van' | 'moto';
export const SIZES: Record<VehicleKind, { len: number; wid: number }> = {
  car: { len: 4.2, wid: 2 }, truck: { len: 9, wid: 2.5 }, bus: { len: 10.5, wid: 2.6 }, van: { len: 5.2, wid: 2.2 }, moto: { len: 2.2, wid: 0.8 },
};
export interface Vehicle { active: boolean; kind: VehicleKind; variant: number; lane: number; s: number; x: number; v: number; len: number; wid: number; passed: boolean; }
const KINDS: VehicleKind[] = ['car', 'car', 'car', 'van', 'truck', 'bus', 'moto'];
/** Each lane flows at one speed, so vehicles never drive through each other. */
export const LANE_SPEEDS = [17, 21, 25, 29];
const WINDOW = 28;

export class TrafficManager {
  pool: Vehicle[] = Array.from({ length: CFG.trafficPool }, () => ({ active: false, kind: 'car' as VehicleKind, variant: 0, lane: 0, s: 0, x: 0, v: 0, len: 4, wid: 2, passed: false }));
  private nextS: number;
  private tick = 0;
  constructor(private rand: () => number, public density: number, startS = 90) { this.nextS = startS; }

  /** Lanes taken within a window around s. */
  lanesNear(s: number, skip?: Vehicle): Set<number> {
    const set = new Set<number>();
    for (const v of this.pool) if (v.active && v !== skip && Math.abs(v.s - s) < WINDOW) set.add(v.lane);
    return set;
  }

  private spawn(s: number) {
    const slot = this.pool.find((v) => !v.active);
    if (!slot) return;
    const taken = this.lanesNear(s);
    if (taken.size >= CFG.lanes - 2) return; // fair: always leave at least two ways through
    const free = [0, 1, 2, 3].filter((l) => !taken.has(l));
    const lane = free[Math.floor(this.rand() * free.length)];
    const kind = KINDS[Math.floor(this.rand() * KINDS.length)];
    Object.assign(slot, { active: true, kind, variant: Math.floor(this.rand() * 4), lane, s, x: laneX(lane), v: LANE_SPEEDS[lane], passed: false, ...SIZES[kind] });
  }

  update(dt: number, playerS: number, frontS = playerS) {
    for (const v of this.pool) {
      if (!v.active) continue;
      v.s += v.v * dt;
      if (v.s < playerS - 60 || v.s > frontS + 700) v.active = false;
    }
    const gap = 100 / Math.max(0.1, this.density);
    while (this.nextS < playerS + 420) {
      if (this.nextS > playerS + 60) this.spawn(this.nextS);
      this.nextS += gap * (0.6 + this.rand() * 0.8);
    }
    // lanes drift past each other; remove distant vehicles before they form a wall
    if (++this.tick % 6 === 0) {
      for (const v of this.pool) {
        if (!v.active || v.s - playerS < 90) continue;
        const others = this.lanesNear(v.s, v);
        others.add(v.lane);
        if (others.size >= CFG.lanes) v.active = false;
      }
    }
  }
}
