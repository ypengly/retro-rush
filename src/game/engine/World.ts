import type { BikeStats, InputState, RaceConfig, RaceResult } from '../../types';
import { ENVS, type EnvTheme } from '../../data/tracks';
import { clamp, rng } from '../../utils/math';
import { CFG, laneX } from './GameConfig';
import type { GameEvent } from './GameEvents';
import { crashBike, newBikeState, stepBike, type BikeState } from '../motorcycle/MotorcyclePhysics';
import { chargeBoost, updateBoost } from '../systems/BoostSystem';
import { TrafficManager } from '../traffic/TrafficManager';
import { overlaps } from '../traffic/CollisionSystem';
import { newRacer, stepRacer, type Racer } from '../ai/AIController';
import { curvature } from '../environment/EnvironmentManager';
import { endlessDensity, nextMilestone } from '../modes/EndlessMode';
import { checkpointPositions, medalFor } from '../modes/TimeTrialMode';

export type Phase = 'countdown' | 'racing' | 'finished';
export interface Coin { active: boolean; s: number; x: number; }

/** The whole simulation for one race. No React, no Three: restarting means making a new World. */
export class World {
  theme: EnvTheme;
  player: BikeState;
  racers: Racer[];
  traffic: TrafficManager;
  coins: Coin[] = Array.from({ length: CFG.coinPool }, () => ({ active: false, s: 0, x: 0 }));
  events: GameEvent[] = [];
  phase: Phase = 'countdown';
  countdown = 3.2;
  time = 0;
  remaining: number;
  coinCount = 0;
  nearMisses = 0;
  crashes = 0;
  topSpeed = 0;
  lives = CFG.endlessLives;
  failed = false;
  lap = 1;
  private checkpoints: number[];
  private milestone = 1;
  private nextCoinS = 120;
  private rand: () => number;
  private lastCount = 4;

  constructor(public cfg: RaceConfig, public stats: BikeStats, public steerSens = 1) {
    this.rand = rng(cfg.seed ?? Math.floor(Math.random() * 1e9));
    this.theme = ENVS[cfg.env];
    this.player = newBikeState(0, laneX(1));
    this.racers = cfg.rivals.map((p, i) => newRacer(i, p, 7 + Math.floor(i / 2) * 6, laneX(i % 2 ? 1 : 2), this.rand));
    this.traffic = new TrafficManager(this.rand, cfg.density);
    this.remaining = cfg.startTime ?? Infinity;
    this.checkpoints = cfg.mode === 'timetrial' ? checkpointPositions(cfg) : [];
  }

  get raceLength() { return this.cfg.lapLength * this.cfg.laps; }
  get position() { return 1 + this.racers.filter((r) => (r.finishTime < Infinity && (this.phase !== 'finished' || r.finishTime < this.time)) || r.s > this.player.s).length; }

  step(dt: number, input: InputState) {
    if (this.phase === 'countdown') {
      this.countdown -= dt;
      const n = Math.ceil(this.countdown);
      if (n < this.lastCount && n >= 1 && n <= 3) { this.lastCount = n; this.events.push({ type: 'count', n }); }
      this.traffic.update(0, 0);
      if (this.countdown <= 0) { this.phase = 'racing'; this.events.push({ type: 'go' }); }
      return;
    }
    const p = this.player;
    if (this.phase === 'finished') {
      // coast to a stop while the results come up
      stepBike(p, this.stats, { throttle: 0, brake: 0.5, steer: 0, boost: false }, dt, 0);
      p.boosting = false;
      this.traffic.update(dt, p.s);
      for (const r of this.racers) stepRacer(r, dt, this.traffic.pool, p, this.cfg.aiSpeed, this.rand);
      return;
    }

    this.time += dt;
    if (updateBoost(p, input.boost, dt)) this.events.push({ type: 'boost' });
    stepBike(p, this.stats, input, dt, curvature(p.s, this.theme), this.steerSens);
    this.topSpeed = Math.max(this.topSpeed, p.v * 3.6);

    if (this.cfg.mode === 'endless') {
      this.traffic.density = endlessDensity(p.s);
      if (p.s >= this.milestone * 1000) {
        this.events.push({ type: 'milestone', km: this.milestone });
        this.coinCount += 10;
        this.milestone = nextMilestone(p.s);
      }
    }
    const front = this.racers.reduce((m, r) => Math.max(m, r.s), p.s);
    this.traffic.update(dt, Math.min(p.s, ...this.racers.map((r) => r.s).filter((s) => s > p.s - 300)), front);
    this.updateCoins(dt);
    this.updateTraffic();
    this.updateRacers(dt);

    const lap = Math.min(this.cfg.laps, Math.floor(p.s / this.cfg.lapLength) + 1);
    if (lap > this.lap) { this.lap = lap; this.events.push({ type: 'lap', lap }); }

    if (this.cfg.mode === 'timetrial') {
      this.remaining -= dt;
      if (this.checkpoints.length && p.s >= this.checkpoints[0]) {
        this.checkpoints.shift();
        this.remaining += this.cfg.checkpointBonus!;
        this.events.push({ type: 'checkpoint', bonus: this.cfg.checkpointBonus! });
      }
    }
    if (p.s >= this.raceLength) this.end(false);
    else if (this.remaining <= 0) { this.remaining = 0; this.end(true); }
  }

  private end(failed: boolean) {
    this.phase = 'finished';
    this.failed = failed;
    this.events.push({ type: failed || (this.racers.length > 0 && this.position > 3) ? 'fail' : 'finish' });
  }

  private updateCoins(dt: number) {
    const p = this.player;
    while (this.nextCoinS < p.s + 350) {
      const x = laneX(Math.floor(this.rand() * CFG.lanes));
      for (let i = 0; i < 5; i++) {
        const c = this.coins.find((k) => !k.active);
        if (c) Object.assign(c, { active: true, s: this.nextCoinS + i * 6, x });
      }
      this.nextCoinS += 130 + this.rand() * 110;
    }
    for (const c of this.coins) {
      if (!c.active) continue;
      const reach = Math.max(1.6, p.v * dt);
      if (Math.abs(c.s - p.s) < reach && Math.abs(c.x - p.x) < 1.3) {
        c.active = false; this.coinCount++; chargeBoost(p, 0.025); this.events.push({ type: 'coin' });
      } else if (c.s < p.s - 10) c.active = false;
    }
  }

  private updateTraffic() {
    const p = this.player;
    const box = { s: p.s, x: p.x, len: 2.1, wid: 0.75 };
    for (const v of this.traffic.pool) {
      if (!v.active) continue;
      if (p.invuln <= 0 && overlaps(box, v)) { this.crash(v.x); continue; }
      if (!v.passed && p.s > v.s) {
        v.passed = true;
        const side = Math.abs(p.x - v.x) - (v.wid + box.wid) / 2;
        if (side >= 0 && side < 1.1 && p.v - v.v > 14 && p.invuln <= 0) { this.nearMisses++; chargeBoost(p, 0.14); this.events.push({ type: 'nearMiss' }); }
      }
    }
  }

  private crash(otherX: number) {
    crashBike(this.player, this.stats, otherX);
    this.crashes++;
    this.events.push({ type: 'crash' });
    if (this.cfg.mode === 'endless' && --this.lives <= 0) this.end(false);
  }

  private updateRacers(dt: number) {
    const p = this.player;
    for (const r of this.racers) {
      stepRacer(r, dt, this.traffic.pool, p, this.cfg.aiSpeed, this.rand);
      if (r.finishTime === Infinity && r.s >= this.raceLength) r.finishTime = this.time;
      if (r.stun <= 0) for (const v of this.traffic.pool) if (v.active && overlaps(r, v)) { r.stun = 1.6; r.v *= 0.5; r.lane = clamp(r.lane + (r.lane < 2 ? 1 : -1), 0, 3); break; }
      // bumping a rival nudges both bikes apart
      if (p.invuln <= 0 && overlaps({ s: p.s, x: p.x, len: 2, wid: 0.75 }, r)) {
        const dir = p.x >= r.x ? 1 : -1;
        p.vx = dir * 6 * (1 - this.stats.stability * 0.6); r.x -= dir * 0.6; p.v *= 0.93; p.invuln = 0.5;
        this.events.push({ type: 'crash' });
      }
    }
  }

  result(): RaceResult {
    const c = this.cfg;
    const finished = !this.failed && (c.mode === 'endless' || this.player.s >= this.raceLength);
    return {
      mode: c.mode, raceId: c.raceId, trackId: c.trackId, env: c.env, title: c.title, finished,
      position: this.racers.length ? this.position : 1, racers: this.racers.length + 1, time: this.time,
      distance: Math.min(this.player.s, this.raceLength), coins: this.coinCount, nearMisses: this.nearMisses,
      crashes: this.crashes, topSpeed: this.topSpeed, medal: finished && c.mode === 'timetrial' ? medalFor(this.time, c.medals) : null,
    };
  }
}
