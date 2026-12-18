import { beforeEach, describe, expect, it } from 'vitest';
import { newBikeState, stepBike, crashBike } from '../src/game/motorcycle/MotorcyclePhysics';
import { updateBoost } from '../src/game/systems/BoostSystem';
import { overlaps } from '../src/game/traffic/CollisionSystem';
import { calcRewards } from '../src/game/systems/RewardSystem';
import { World } from '../src/game/engine/World';
import { BIKES, getBike } from '../src/data/motorcycles';
import { CHAMPIONSHIPS } from '../src/data/championships';
import { TRIALS, trialConfig, endlessConfig } from '../src/data/tracks';
import { newRacer, stepRacer, PERSONALITIES } from '../src/game/ai/AIController';
import { Controller } from '../src/game/motorcycle/MotorcycleController';
import { DEFAULT_KEYS } from '../src/stores/settingsStore';
import { defaultSave, sanitize, SAVE_KEY, SAVE_VERSION } from '../src/stores/save';
import { rng } from '../src/utils/math';
import type { InputState, RaceConfig } from '../src/types';

const idle: InputState = { throttle: 0, brake: 0, steer: 0, boost: false };
const gas: InputState = { ...idle, throttle: 1 };
const run = (b: ReturnType<typeof newBikeState>, stats = getBike('street').stats, input = gas, secs = 1) => { for (let i = 0; i < secs * 60; i++) stepBike(b, stats, input, 1 / 60); };

describe('motorcycle physics', () => {
  it('accelerates but never exceeds top speed', () => {
    const b = newBikeState(); run(b, undefined, gas, 6);
    expect(b.v).toBeGreaterThan(20);
    run(b, undefined, gas, 60);
    expect(b.v * 3.6).toBeLessThanOrEqual(getBike('street').stats.topSpeed + 0.5);
  });
  it('faster bikes accelerate harder and reach higher speeds', () => {
    const a = newBikeState(), z = newBikeState();
    run(a, getBike('street').stats, gas, 5); run(z, getBike('legend').stats, gas, 5);
    expect(z.v).toBeGreaterThan(a.v);
  });
  it('steers left and right and leans into the turn', () => {
    const l = newBikeState(0, 0), r = newBikeState(0, 0); l.v = r.v = 40;
    run(l, undefined, { ...gas, steer: -1 }, 0.5); run(r, undefined, { ...gas, steer: 1 }, 0.5);
    expect(l.x).toBeLessThan(-1); expect(r.x).toBeGreaterThan(1);
    expect(l.lean).toBeLessThan(0); expect(r.lean).toBeGreaterThan(0);
  });
  it('better handling steers faster', () => {
    const a = newBikeState(0, 0), z = newBikeState(0, 0); a.v = z.v = 40;
    run(a, getBike('street').stats, { ...gas, steer: 1 }, 0.4); run(z, getBike('legend').stats, { ...gas, steer: 1 }, 0.4);
    expect(z.x).toBeGreaterThan(a.x);
  });
  it('brakes harder than coasting', () => {
    const a = newBikeState(), c = newBikeState(); a.v = c.v = 50;
    run(a, undefined, { ...idle, brake: 1 }, 1); run(c, undefined, idle, 1);
    expect(a.v).toBeLessThan(c.v - 10);
  });
  it('stays inside the barrier and slows off the road', () => {
    const b = newBikeState(0, 0); b.v = 50; run(b, undefined, { ...gas, steer: 1 }, 6);
    expect(Math.abs(b.x)).toBeLessThanOrEqual(10.5); expect(b.offroad).toBe(true);
  });
  it('stable bikes lose less speed in a crash', () => {
    const a = newBikeState(), z = newBikeState(); a.v = z.v = 40;
    crashBike(a, getBike('street').stats, 0); crashBike(z, getBike('desert').stats, 0);
    expect(z.v).toBeGreaterThan(a.v);
  });
  it('all eight bikes have distinct stat lines', () => {
    expect(BIKES).toHaveLength(8);
    expect(new Set(BIKES.map((b) => JSON.stringify(b.stats))).size).toBe(8);
  });
});

describe('boost', () => {
  it('needs charge to start, drains while active and recharges when released', () => {
    const b = newBikeState(); b.v = 40; b.boost = 0.05;
    expect(updateBoost(b, true, 0.1)).toBe(false); expect(b.boosting).toBe(false);
    b.boost = 1; expect(updateBoost(b, true, 0.1)).toBe(true);
    for (let i = 0; i < 60; i++) updateBoost(b, true, 1 / 60);
    expect(b.boost).toBeLessThan(0.7);
    for (let i = 0; i < 600 && b.boosting; i++) updateBoost(b, true, 1 / 60);
    expect(b.boosting).toBe(false);
    const low = b.boost; for (let i = 0; i < 120; i++) updateBoost(b, false, 1 / 60);
    expect(b.boost).toBeGreaterThan(low);
  });
  it('raises speed above the normal top speed', () => {
    const b = newBikeState(); run(b, undefined, gas, 40); const top = b.v;
    b.boost = 1; b.boosting = true; run(b, undefined, gas, 3);
    expect(b.v).toBeGreaterThan(top);
  });
});

describe('collision', () => {
  it('detects overlap in road space', () => {
    const a = { s: 0, x: 0, len: 2, wid: 1 };
    expect(overlaps(a, { s: 1, x: 0.5, len: 4, wid: 2 })).toBe(true);
    expect(overlaps(a, { s: 10, x: 0, len: 4, wid: 2 })).toBe(false);
    expect(overlaps(a, { s: 0, x: 5, len: 4, wid: 2 })).toBe(false);
  });
});

const quick: RaceConfig = { mode: 'quick', env: 'countryside', title: 't', lapLength: 400, laps: 1, density: 1, aiSpeed: 50, rivals: ['balanced', 'expert'], rewardScale: 1, seed: 7 };
const finishRace = (w: World, input: InputState = gas) => { for (let i = 0; i < 60 * 120 && w.phase !== 'finished'; i++) w.step(1 / 60, { ...input, steer: 0 }); };

describe('world, races and rewards', () => {
  it('counts down then starts racing', () => {
    const w = new World(quick, getBike('street').stats);
    expect(w.phase).toBe('countdown'); for (let i = 0; i < 60 * 4; i++) w.step(1 / 60, idle);
    expect(w.phase).toBe('racing');
  });
  it('finishes a race and reports a result', () => {
    const w = new World({ ...quick, rivals: [] }, getBike('legend').stats); finishRace(w);
    const r = w.result(); expect(w.phase).toBe('finished'); expect(r.finished).toBe(true); expect(r.distance).toBeGreaterThanOrEqual(399);
  });
  it('a crash costs speed and gives brief invulnerability', () => {
    const w = new World({ ...quick, rivals: [] }, getBike('street').stats);
    for (let i = 0; i < 60 * 4; i++) w.step(1 / 60, idle);
    w.player.v = 40; w.traffic.pool[0].active = true; Object.assign(w.traffic.pool[0], { s: w.player.s + 0.5, x: w.player.x, len: 4, wid: 2, lane: 1, v: 10 });
    w.step(1 / 60, gas);
    expect(w.crashes).toBe(1); expect(w.player.v).toBeLessThan(25); expect(w.player.invuln).toBeGreaterThan(1);
  });
  it('time trial ends when the clock runs out', () => {
    const w = new World(trialConfig(TRIALS[0]), getBike('street').stats);
    for (let i = 0; i < 60 * 80 && w.phase !== 'finished'; i++) w.step(1 / 60, idle);
    expect(w.failed).toBe(true); expect(w.result().finished).toBe(false);
  });
  it('endless mode ends after three crashes', () => {
    const w = new World(endlessConfig('desert'), getBike('street').stats);
    for (let i = 0; i < 60 * 4; i++) w.step(1 / 60, idle);
    for (let k = 0; k < 3; k++) { w.player.invuln = 0; Object.assign(w.traffic.pool[k], { active: true, s: w.player.s, x: w.player.x, len: 4, wid: 2, lane: 1, v: 0 }); w.step(1 / 60, idle); }
    expect(w.phase).toBe('finished');
  });
  it('rewards come from real results', () => {
    const base = { mode: 'quick' as const, env: 'sunset' as const, title: '', finished: true, racers: 5, time: 60, distance: 1000, nearMisses: 0, crashes: 0, topSpeed: 200, medal: null };
    const win = calcRewards({ ...base, position: 1, coins: 20 }, 1, false), last = calcRewards({ ...base, position: 5, coins: 0 }, 1, false);
    expect(win.total).toBeGreaterThan(last.total);
    expect(win.lines.find((l) => l.label === 'reward.pickups')?.coins).toBe(20);
    expect(calcRewards({ ...base, position: 1, coins: 0, crashes: 2 }, 1, false).lines.some((l) => l.label === 'reward.clean')).toBe(false);
    expect(calcRewards({ ...base, mode: 'timetrial', racers: 1, position: 1, coins: 0, medal: 'gold' }, 1, false).lines.some((l) => l.label === 'reward.medal')).toBe(true);
  });
  it('restarting builds a clean world', () => {
    const cfg = { ...quick, seed: 3 }, w1 = new World(cfg, getBike('street').stats);
    for (let i = 0; i < 600; i++) w1.step(1 / 60, gas);
    const w2 = new World(cfg, getBike('street').stats);
    expect(w2.player.s).toBe(0); expect(w2.time).toBe(0); expect(w2.coinCount).toBe(0); expect(w2.phase).toBe('countdown'); expect(w2.crashes).toBe(0);
  });
  it('career has six championships with rising difficulty', () => {
    expect(CHAMPIONSHIPS).toHaveLength(6);
    expect(CHAMPIONSHIPS[5].races[0].aiSpeed).toBeGreaterThan(CHAMPIONSHIPS[0].races[0].aiSpeed);
  });
});

describe('traffic fairness', () => {
  it('always leaves at least two free lanes near any spawn', () => {
    const w = new World({ ...quick, rivals: [], density: 3 }, getBike('street').stats);
    for (let i = 0; i < 60 * 40; i++) {
      w.step(1 / 60, gas);
      for (let s = w.player.s; s < w.player.s + 300; s += 25) expect(w.traffic.lanesNear(s).size).toBeLessThanOrEqual(3);
    }
  });
});

describe('AI opponents', () => {
  const rand = rng(1);
  it('personalities differ and expert beats beginner', () => {
    expect(PERSONALITIES.expert.pace).toBeGreaterThan(PERSONALITIES.beginner.pace);
    const sim = (p: 'beginner' | 'expert') => { const r = newRacer(0, p, 0, 0, rng(5)); for (let i = 0; i < 60 * 20; i++) stepRacer(r, 1 / 60, [], { s: 0, x: 0 }, 50, rand); return r.s; };
    expect(sim('expert')).toBeGreaterThan(sim('beginner'));
  });
  it('slows behind traffic and stays on the road', () => {
    const r = newRacer(0, 'balanced', 0, -5.4, rng(2)); const veh = { active: true, kind: 'bus' as const, variant: 0, lane: 0, s: 40, x: -5.4, v: 5, len: 10, wid: 2.6, passed: false };
    for (let i = 0; i < 60 * 3; i++) stepRacer(r, 1 / 60, [veh], { s: 0, x: 0 }, 55, rand);
    expect(Math.abs(r.x)).toBeLessThan(8);
  });
});

describe('input', () => {
  it('keyboard and touch drive the same InputState', () => {
    const c = new Controller(); const s = { keys: DEFAULT_KEYS, autoThrottle: false };
    c.keyDown('KeyW'); c.keyDown('ArrowLeft'); expect(c.read(s)).toMatchObject({ throttle: 1, steer: -1 });
    c.clear(); c.press('right', 1); c.press('brake', 2); c.press('boost', 3);
    expect(c.read(s)).toMatchObject({ steer: 1, brake: 1, boost: true });
    c.release('right', 1); expect(c.read(s).steer).toBe(0);
    c.clear(); expect(c.read({ keys: DEFAULT_KEYS, autoThrottle: true }).throttle).toBe(1);
  });
});

describe('save system', () => {
  beforeEach(() => localStorage.clear());
  it('repairs corrupt and malicious data', () => {
    expect(sanitize(null)).toEqual(defaultSave()); expect(sanitize('x')).toEqual(defaultSave());
    const s = sanitize({ coins: -5, unlocked: ['legend', 'nope'], selected: 'shadow', achievements: ['firstRace', 'bogus'], colors: { street: 'red', legend: '#ffffff' }, version: 1 });
    expect(s.coins).toBe(0); expect(s.unlocked).toEqual(['street', 'legend']); expect(s.selected).toBe('street');
    expect(s.achievements).toEqual(['firstRace']); expect(s.colors).toEqual({ legend: '#ffffff' }); expect(s.version).toBe(SAVE_VERSION);
    expect(sanitize({ version: 99, coins: 5 })).toEqual(defaultSave());
  });
});

describe('player store persistence and state transitions', () => {
  beforeEach(() => { localStorage.clear(); });
  it('saves purchases and results, and reloads them', async () => {
    const { usePlayer } = await import('../src/stores/playerStore');
    const { useGame } = await import('../src/stores/gameStore');
    usePlayer.getState().reset();
    expect(usePlayer.getState().buy('legend')).toBe(false);
    usePlayer.setState({ coins: 1000 });
    expect(usePlayer.getState().buy('phantom')).toBe(true);
    expect(usePlayer.getState().coins).toBe(300);
    const cfg = CHAMPIONSHIPS[0].races[0];
    const out = usePlayer.getState().applyResult({ mode: 'career', raceId: cfg.raceId, env: 'countryside', title: '', finished: true, position: 1, racers: 4, time: 70, distance: 2200, coins: 12, nearMisses: 2, crashes: 0, topSpeed: 180, medal: null }, cfg);
    expect(out.total).toBeGreaterThan(12); expect(out.achievements).toEqual(expect.arrayContaining(['firstRace', 'firstWin']));
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    expect(saved.unlocked).toContain('phantom'); expect(saved.cleared[cfg.raceId!]).toBe(1); expect(saved.bestTimes[cfg.raceId!]).toBe(70);
    // flow: menu -> race -> pause -> restart -> menu
    const g = useGame.getState(); expect(g.screen).toBe('menu');
    g.startRace(quick); expect(useGame.getState().screen).toBe('race');
    useGame.getState().pause(true); expect(useGame.getState().paused).toBe(true);
    useGame.getState().restart(); expect(useGame.getState().paused).toBe(false);
    useGame.getState().quit(); expect(useGame.getState().screen).toBe('menu');
  });
});
