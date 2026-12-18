import type { EnvId, RaceConfig } from '../types';
export interface EnvTheme {
  name: string; skyTop: string; skyMid: string; skyLow: string; sun: string; sunHeight: number;
  ground: string; groundAlt: string; ridge: string; ridgeHeight: number; light: string; ambient: number;
  curve: number; hill: number; sea: boolean; wall: boolean; night: boolean;
}
export const ENVS: Record<EnvId, EnvTheme> = {
  countryside: { name: 'Green Countryside', skyTop: '#2f7fd8', skyMid: '#8cc8f2', skyLow: '#e9f5d8', sun: '#fff3b0', sunHeight: 0.32, ground: '#4f9d3a', groundAlt: '#468f33', ridge: '#3f7f58', ridgeHeight: 1, light: '#fff6e0', ambient: 1.1, curve: 45, hill: 5, sea: false, wall: false, night: false },
  sunset: { name: 'Sunset Highway', skyTop: '#2b1b5a', skyMid: '#d9467a', skyLow: '#ffb457', sun: '#ffd36b', sunHeight: 0.1, ground: '#5d6b35', groundAlt: '#535f2f', ridge: '#4a2a5e', ridgeHeight: 1.1, light: '#ffb98a', ambient: 0.95, curve: 55, hill: 6, sea: false, wall: false, night: false },
  desert: { name: 'Desert Run', skyTop: '#3a86c8', skyMid: '#f2c98a', skyLow: '#f7e2b5', sun: '#fff0c0', sunHeight: 0.28, ground: '#d9a55c', groundAlt: '#cd9850', ridge: '#b0643a', ridgeHeight: 0.9, light: '#ffe2b0', ambient: 1.1, curve: 40, hill: 7, sea: false, wall: false, night: false },
  mountain: { name: 'Mountain Pass', skyTop: '#25508f', skyMid: '#7fa6d0', skyLow: '#dbe8f0', sun: '#ffffff', sunHeight: 0.35, ground: '#5f7a54', groundAlt: '#556e4c', ridge: '#59698a', ridgeHeight: 2.1, light: '#eef4ff', ambient: 1.05, curve: 85, hill: 11, sea: false, wall: true, night: false },
  coast: { name: 'Coastal Road', skyTop: '#1668c4', skyMid: '#64c6ea', skyLow: '#fbe9c6', sun: '#fff6c8', sunHeight: 0.2, ground: '#d8c27e', groundAlt: '#cdb772', ridge: '#2f7c86', ridgeHeight: 0.6, light: '#fff2d8', ambient: 1.15, curve: 65, hill: 4, sea: true, wall: false, night: false },
  city: { name: 'Neon City', skyTop: '#0b0726', skyMid: '#35175f', skyLow: '#c43b8e', sun: '#ff5fa2', sunHeight: 0.14, ground: '#232238', groundAlt: '#1e1d31', ridge: '#140f30', ridgeHeight: 0.8, light: '#b9a8ff', ambient: 1.25, curve: 35, hill: 3, sea: false, wall: false, night: true },
};

export interface TrialTrack { id: string; name: string; env: EnvId; length: number; checkpoints: number; density: number; medals: { gold: number; silver: number; bronze: number }; }
const trial = (id: string, name: string, env: EnvId, length: number, density: number): TrialTrack => {
  // medal targets derive from track length: gold ≈ 50 m/s average, bronze ≈ 39 m/s
  return { id, name, env, length, checkpoints: 4, density, medals: { gold: Math.round(length / 50), silver: Math.round(length / 44), bronze: Math.round(length / 39) } };
};
export const TRIALS: TrialTrack[] = [
  trial('tt-country', 'Meadow Sprint', 'countryside', 2400, 1.4),
  trial('tt-sunset', 'Golden Hour', 'sunset', 2800, 1.6),
  trial('tt-desert', 'Dust Devil', 'desert', 3200, 1.6),
  trial('tt-mountain', 'Switchback Dash', 'mountain', 3200, 1.7),
  trial('tt-coast', 'Seaside Charge', 'coast', 3600, 1.9),
  trial('tt-city', 'Neon Mile', 'city', 3600, 2.1),
];
export const trialConfig = (t: TrialTrack): RaceConfig => ({
  mode: 'timetrial', env: t.env, title: t.name, trackId: t.id, lapLength: t.length, laps: 1,
  density: t.density, aiSpeed: 0, rivals: [], rewardScale: 1, checkpoints: t.checkpoints,
  // generous enough to finish at ~33 m/s average
  startTime: Math.round(t.length / t.checkpoints / 33) + 6, checkpointBonus: Math.round(t.length / t.checkpoints / 33), medals: t.medals,
});
export const endlessConfig = (env: EnvId): RaceConfig => ({
  mode: 'endless', env, title: 'Endless Highway', lapLength: Infinity, laps: 1, density: 1.4, aiSpeed: 0, rivals: [], rewardScale: 1,
});
