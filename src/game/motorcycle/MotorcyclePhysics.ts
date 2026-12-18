import type { BikeStats, InputState } from '../../types';
import { clamp, damp } from '../../utils/math';
import { CFG } from '../engine/GameConfig';

export interface BikeState { s: number; x: number; v: number; vx: number; lean: number; boost: number; boosting: boolean; braking: boolean; offroad: boolean; invuln: number; }
export const newBikeState = (s = 0, x = 0): BikeState => ({ s, x, v: 0, vx: 0, lean: 0, boost: 0.5, boosting: false, braking: false, offroad: false, invuln: 0 });

/** Arcade motorcycle model in road space. `curv` is road curvature (1/m) at the bike. */
export function stepBike(b: BikeState, stats: BikeStats, input: InputState, dt: number, curv = 0, steerSens = 1) {
  const top = stats.topSpeed / 3.6;
  const vmax = top * (b.boosting ? CFG.boostSpeed : 1);
  const throttle = b.boosting ? 1 : input.throttle;

  if (input.brake > 0) b.v -= stats.braking * input.brake * dt;
  else if (throttle > 0) {
    // strong pull low down, tapering toward top speed
    const room = 1 - Math.pow(b.v / vmax, 2);
    if (room > 0) b.v += stats.accel * (b.boosting ? CFG.boostAccel : 1) * throttle * room * dt;
    else b.v -= 8 * dt; // bleed off after a boost
  } else b.v -= (3 + b.v * 0.04) * dt;

  b.offroad = Math.abs(b.x) > CFG.roadHalf + 0.2;
  if (b.offroad && b.v > top * 0.35) b.v -= 24 * dt;
  b.v = clamp(b.v, 0, top * CFG.boostSpeed);
  b.braking = input.brake > 0 && b.v > 8;

  const maxLat = 6.5 + stats.handling * 8;
  const grip = clamp(b.v / 18, 0, 1);
  const steer = clamp(input.steer * steerSens, -1, 1);
  b.vx = damp(b.vx, steer * maxLat * grip, 5 + stats.handling * 9, dt);
  // bends push the bike outward; stable bikes resist more
  const push = -curv * b.v * b.v * (0.55 - stats.stability * 0.3);
  b.x += (b.vx + push * grip) * dt;
  if (Math.abs(b.x) > CFG.edgeLimit) { b.x = Math.sign(b.x) * CFG.edgeLimit; b.vx = 0; b.v *= 1 - 0.6 * dt; }

  b.lean = damp(b.lean, clamp((b.vx / maxLat) * 0.55 + curv * b.v * b.v * 0.035, -0.6, 0.6), 9, dt);
  b.s += b.v * dt;
  b.invuln = Math.max(0, b.invuln - dt);
}

export function crashBike(b: BikeState, stats: BikeStats, otherX: number) {
  b.v *= 0.25 + stats.stability * 0.3;
  b.vx = (b.x >= otherX ? 1 : -1) * (9 - stats.stability * 5);
  b.boosting = false;
  b.invuln = 1.8;
}
