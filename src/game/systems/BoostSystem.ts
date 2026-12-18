import { CFG } from '../engine/GameConfig';
import type { BikeState } from '../motorcycle/MotorcyclePhysics';
import { clamp } from '../../utils/math';
/** Updates the meter; returns true on the frame the boost ignites. */
export function updateBoost(b: BikeState, wants: boolean, dt: number): boolean {
  const was = b.boosting;
  b.boosting = wants && (was ? b.boost > 0 : b.boost >= CFG.boostMinStart);
  b.boost = clamp(b.boost + (b.boosting ? -CFG.boostDrain : b.v > 10 ? CFG.boostRegen : 0) * dt, 0, 1);
  return b.boosting && !was;
}
export const chargeBoost = (b: BikeState, amount: number) => { b.boost = clamp(b.boost + amount, 0, 1); };
