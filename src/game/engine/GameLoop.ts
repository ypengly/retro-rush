import { CFG } from './GameConfig';
import { session, useGame, type Hud } from '../../stores/gameStore';
import { useSettings } from '../../stores/settingsStore';
import { usePlayer } from '../../stores/playerStore';
import { controller } from '../motorcycle/MotorcycleController';
import { audio } from '../systems/AudioSystem';
import { ACHIEVEMENTS } from '../../data/achievements';
import { t } from '../../utils/i18n';
import type { World } from './World';
import { clearAhead } from '../ai/AIController';

let acc = 0, hudClock = 0, endClock = 0, seen = -1, braking = false;
export const fx = { shake: 0 };

function unlock(id: string) {
  if (usePlayer.getState().unlockAchievement(id)) useGame.getState().toast(`${t('achievement')}: ${ACHIEVEMENTS.find((a) => a.id === id)!.name}`, 'achievement');
}

function handleEvents(w: World) {
  const toast = useGame.getState().toast;
  for (const e of w.events) {
    if (e.type === 'count') audio.play('count');
    else if (e.type === 'go') audio.play('go');
    else if (e.type === 'crash') { audio.play('crash'); fx.shake = 1; navigator.vibrate?.(60); }
    else if (e.type === 'coin') audio.play('coin', 0.6);
    else if (e.type === 'nearMiss') { audio.play('near'); toast(t('toast.nearMiss')); }
    else if (e.type === 'boost') { audio.play('boost'); fx.shake = 0.35; }
    else if (e.type === 'lap') toast(e.lap === w.cfg.laps ? t('toast.finalLap') : `${t('hud.lap')} ${e.lap}`);
    else if (e.type === 'checkpoint') { audio.play('go', 0.6); toast(`${t('toast.checkpoint')} +${e.bonus}s`); }
    else if (e.type === 'milestone') { audio.play('go', 0.5); toast(`${e.km} km  +10`); if (e.km >= 5) unlock('survivor'); }
    else if (e.type === 'finish') audio.play('win');
    else if (e.type === 'fail') audio.play('lose');
  }
  w.events.length = 0;
}

const snapshot = (w: World): Hud => ({
  phase: w.phase, countdown: Math.ceil(w.countdown), speed: Math.round(w.player.v * 3.6), position: w.position, racers: w.racers.length + 1,
  distance: w.player.s, lap: w.lap, laps: w.cfg.laps, time: w.time, remaining: w.remaining, coins: w.coinCount,
  boost: w.player.boost, boosting: w.player.boosting, lives: w.lives,
  progress: Math.min(1, w.player.s / w.raceLength), rivals: w.racers.map((r) => Math.min(1, r.s / w.raceLength)),
});

/** Autopilot for the menu backdrop. */
function attractInput(w: World) {
  const p = w.player;
  const lanes = [0, 1, 2, 3].map((l) => ({ l, gap: clearAhead(l, p.s, w.traffic.pool).gap - Math.abs(-5.4 + l * 3.6 - p.x) * 2 }));
  const best = lanes.sort((a, b) => b.gap - a.gap)[0].l;
  return { throttle: p.v < 40 ? 1 : 0, brake: 0, steer: Math.max(-0.6, Math.min(0.6, (-5.4 + best * 3.6 - p.x) * 0.35)), boost: false };
}

export function tick(delta: number) {
  const w = session.world;
  if (!w) return;
  const game = useGame.getState(), settings = useSettings.getState();
  if (session.runId !== seen) { seen = session.runId; acc = hudClock = endClock = 0; fx.shake = 0; braking = false; }
  if (game.screen === 'race' && controller.padPausePressed()) game.pause(!game.paused);
  if (game.paused) { audio.stopEngine(); return; }

  acc += Math.min(delta, 0.1);
  const attract = w.cfg.mode === 'attract';
  while (acc >= CFG.step) {
    acc -= CFG.step;
    if (attract) { if (w.phase === 'countdown') w.countdown = 0; w.player.invuln = 1; w.step(CFG.step, attractInput(w)); }
    else w.step(CFG.step, controller.read(settings));
  }
  fx.shake = Math.max(0, fx.shake - delta * 2.2);
  if (attract) { w.events.length = 0; audio.stopEngine(); return; }
  handleEvents(w);

  if (game.screen !== 'race') { audio.stopEngine(); return; }
  if (w.player.braking && !braking) audio.play('brake', 0.6);
  braking = w.player.braking;
  const top = w.stats.topSpeed / 3.6;
  // fake gears: revs climb and drop as speed rises
  const gear = Math.min(4.999, (w.player.v / top) * 5);
  audio.engine(w.player.v < 1 ? 0 : 0.25 + (gear % 1) * 0.4 + (gear / 5) * 0.35, w.player.boosting, w.player.offroad && w.player.v > 5 ? 0.5 : Math.abs(w.player.lean) > 0.45 ? 0.08 : 0);
  if (w.topSpeed >= 250) unlock('speedDemon');

  if ((hudClock += delta) > 0.08 || !game.hud) { hudClock = 0; useGame.setState({ hud: snapshot(w) }); }
  if (w.phase === 'finished' && (endClock += delta) > 1.8) game.finish();
}
