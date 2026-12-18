import type { EnvId, Personality, RaceConfig } from '../types';
export interface Championship { id: string; name: string; env: EnvId; bonus: number; races: RaceConfig[]; }

const R = (rivals: string): Personality[] => [...rivals].map((c) => ({ b: 'beginner', n: 'balanced', a: 'aggressive', e: 'expert' } as const)[c as 'b']);

function champ(i: number, id: string, name: string, env: EnvId, aiSpeed: number, density: number, fields: string[], names: string[]): Championship {
  return {
    id, name, env, bonus: 400 + i * 350,
    races: names.map((title, r) => ({
      mode: 'career', env, title, raceId: `${id}-${r + 1}`, lapLength: 1100 + i * 100 + r * 100,
      laps: r === 2 ? 3 : 2, density: density + r * 0.12, aiSpeed: aiSpeed + r * 1.2,
      rivals: R(fields[r]), rewardScale: 1 + i * 0.4,
    })),
  };
}

export const CHAMPIONSHIPS: Championship[] = [
  champ(0, 'beginner', 'Beginner Highway', 'countryside', 43, 0.9, ['bbb', 'bbbn', 'bbnn'], ['First Gear', 'Farm Road Run', 'Rookie Final']),
  champ(1, 'sunset', 'Sunset Challenge', 'sunset', 49, 1.1, ['bnnn', 'bnna', 'nnaa'], ['Amber Mile', 'Dusk Duel', 'Last Light']),
  champ(2, 'desert', 'Desert Championship', 'desert', 55, 1.2, ['nnaa', 'nnaae', 'naaae'], ['Sand Trap', 'Heat Haze', 'Canyon Crown']),
  champ(3, 'mountain', 'Mountain Rush', 'mountain', 60, 1.3, ['naae', 'naaee', 'aaaee'], ['Foothills', 'High Pass', 'Summit Sprint']),
  champ(4, 'coast', 'Coastal Grand Prix', 'coast', 66, 1.4, ['aaee', 'aaeee', 'aeeee'], ['Harbour Start', 'Cliffside', 'Lighthouse GP']),
  champ(5, 'legends', 'Highway Legends Championship', 'city', 71, 1.5, ['aaeee', 'aeeee', 'eeeee'], ['City Lights', 'Neon Gauntlet', 'Legend Finale']),
];
export const ALL_RACES = CHAMPIONSHIPS.flatMap((c) => c.races);
