import type { InputState } from '../../types';
import type { Action, Settings } from '../../stores/settingsStore';

/** Keyboard, touch and gamepad all feed this one object; the World only sees InputState. */
export class Controller {
  private keys = new Set<string>();
  private touch = new Map<Action, Set<number>>();
  private padPause = false;

  keyDown(code: string) { this.keys.add(code); }
  keyUp(code: string) { this.keys.delete(code); }
  press(a: Action, pointer: number) { (this.touch.get(a) ?? this.touch.set(a, new Set()).get(a)!).add(pointer); }
  release(a: Action, pointer: number) { this.touch.get(a)?.delete(pointer); }
  clear() { this.keys.clear(); this.touch.clear(); }

  read(s: Pick<Settings, 'keys' | 'autoThrottle'>): InputState {
    const on = (a: Action) => s.keys[a].some((k) => this.keys.has(k)) || !!this.touch.get(a)?.size;
    let steer = (on('right') ? 1 : 0) - (on('left') ? 1 : 0);
    let throttle = on('accelerate') ? 1 : 0, brake = on('brake') ? 1 : 0, boost = on('boost');
    const pad = this.pad();
    if (pad) {
      const x = pad.axes[0] ?? 0;
      if (Math.abs(x) > 0.15) steer = x;
      if (pad.buttons[14]?.pressed) steer = -1;
      if (pad.buttons[15]?.pressed) steer = 1;
      throttle = Math.max(throttle, pad.buttons[7]?.value ?? 0, pad.buttons[0]?.pressed ? 1 : 0);
      brake = Math.max(brake, pad.buttons[6]?.value ?? 0, pad.buttons[1]?.pressed ? 1 : 0);
      boost = boost || !!pad.buttons[2]?.pressed || !!pad.buttons[5]?.pressed;
    }
    if (s.autoThrottle && !brake) throttle = 1;
    return { steer, throttle, brake, boost };
  }
  private pad() {
    return typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) ?? null : null;
  }
  /** True once per press of the gamepad Start button. */
  padPausePressed() {
    const down = !!this.pad()?.buttons[9]?.pressed;
    const fired = down && !this.padPause;
    this.padPause = down;
    return fired;
  }
}
export const controller = new Controller();
