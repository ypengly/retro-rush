import type { PerspectiveCamera } from 'three';
import { damp } from '../../utils/math';
import type { BikeState } from '../motorcycle/MotorcyclePhysics';

const look = { x: 0 };
/** Chase camera. The road is drawn relative to the player, so the bike sits at z = 0. */
export function followCamera(cam: PerspectiveCamera, b: BikeState, dt: number, opts: { sens: number; shake: number; snap: boolean; time: number }) {
  const rate = opts.snap ? 1000 : 3.5 + opts.sens * 3.5;
  const speed = Math.min(1, b.v / 80);
  // narrow screens need a wider lens to keep the neighbouring lanes in view
  const base = cam.aspect < 1 ? 82 : 60;
  cam.fov = damp(cam.fov, base + speed * 11 * opts.sens + (b.boosting ? 9 : 0), 4, dt);
  cam.position.x = damp(cam.position.x, b.x * 0.82 - b.vx * 0.04 * opts.sens, rate, dt);
  cam.position.y = damp(cam.position.y, 3.3 - speed * 0.5, 4, dt);
  cam.position.z = damp(cam.position.z, 6.2 + speed * 0.8 + (b.boosting ? 0.9 : 0), 4, dt);
  const s = opts.shake * opts.shake * 0.35;
  cam.position.x += Math.sin(opts.time * 71) * s;
  cam.position.y += Math.sin(opts.time * 93) * s;
  look.x = damp(look.x, b.x * 0.9 + b.vx * 0.12 * opts.sens, rate, dt);
  cam.lookAt(look.x, 1.5, -10);
  cam.rotateZ(-b.lean * 0.09 * opts.sens);
  cam.updateProjectionMatrix();
}
