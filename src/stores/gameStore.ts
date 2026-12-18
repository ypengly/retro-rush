import { create } from 'zustand';
import type { EnvId, RaceConfig, RaceResult } from '../types';
import { World } from '../game/engine/World';
import { getBike } from '../data/motorcycles';
import { usePlayer, type Outcome } from './playerStore';
import { useSettings } from './settingsStore';
import { controller } from '../game/motorcycle/MotorcycleController';

export type Screen = 'menu' | 'modes' | 'career' | 'endless' | 'timetrial' | 'garage' | 'collection' | 'achievements' | 'settings' | 'howto' | 'race' | 'results';
export interface Hud {
  phase: string; countdown: number; speed: number; position: number; racers: number; distance: number; lap: number; laps: number;
  time: number; remaining: number; coins: number; boost: number; boosting: boolean; lives: number; progress: number; rivals: number[];
}
export interface Toast { id: number; text: string; kind: 'info' | 'achievement'; }

/** The running simulation. Kept outside React state so the 60 Hz loop never re-renders the UI. */
export const session = { world: null as World | null, runId: 0 };
const makeAttract = (env: EnvId) => new World({ mode: 'attract', env, title: '', lapLength: Infinity, laps: 1, density: 1.2, aiSpeed: 0, rivals: [], rewardScale: 0 }, getBike('velocity').stats);

interface GameStore {
  screen: Screen; back: Screen; config: RaceConfig | null; paused: boolean; pauseSettings: boolean;
  hud: Hud | null; result: RaceResult | null; outcome: Outcome | null; toasts: Toast[]; env: EnvId;
  go(s: Screen): void;
  startRace(cfg: RaceConfig): void;
  restart(): void;
  pause(p: boolean): void;
  setPauseSettings(v: boolean): void;
  finish(): void;
  quit(): void;
  toast(text: string, kind?: Toast['kind']): void;
}
let toastId = 0;

export const useGame = create<GameStore>((set, get) => {
  const launch = (cfg: RaceConfig) => {
    const p = usePlayer.getState();
    controller.clear();
    session.world = new World(cfg, getBike(p.selected).stats, useSettings.getState().steerSens);
    session.runId++;
    set({ screen: 'race', config: cfg, paused: false, pauseSettings: false, hud: null, result: null, outcome: null, env: cfg.env, toasts: [] });
  };
  return {
    screen: 'menu', back: 'menu', config: null, paused: false, pauseSettings: false, hud: null, result: null, outcome: null, toasts: [], env: 'sunset',
    go: (screen) => set((s) => ({ screen, back: s.screen })),
    startRace: launch,
    restart: () => { const c = get().config; if (c) launch(c); },
    pause: (paused) => { if (get().screen === 'race') { controller.clear(); set({ paused, pauseSettings: false }); } },
    setPauseSettings: (pauseSettings) => set({ pauseSettings }),
    finish: () => {
      const { config } = get(), w = session.world;
      if (!w || !config || get().screen !== 'race') return;
      const result = w.result();
      set({ screen: 'results', result, outcome: usePlayer.getState().applyResult(result, config) });
    },
    quit: () => {
      controller.clear();
      session.world = makeAttract('sunset');
      session.runId++;
      set({ screen: 'menu', config: null, paused: false, hud: null, env: 'sunset', toasts: [] });
    },
    toast: (text, kind = 'info') => {
      const id = ++toastId;
      set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, kind }] }));
      setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), kind === 'achievement' ? 3500 : 1500);
    },
  };
});
session.world = makeAttract('sunset');
