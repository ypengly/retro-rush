export type ModeId = 'quick' | 'career' | 'endless' | 'timetrial' | 'attract';
export type EnvId = 'countryside' | 'sunset' | 'desert' | 'mountain' | 'coast' | 'city';
export type Personality = 'beginner' | 'balanced' | 'aggressive' | 'expert';
export type Medal = 'gold' | 'silver' | 'bronze' | null;
export type Quality = 'low' | 'medium' | 'high';

export interface BikeStats { topSpeed: number; accel: number; handling: number; braking: number; stability: number; }
export interface Bike { id: string; name: string; blurb: string; price: number; stats: BikeStats; color: string; }

export interface InputState { throttle: number; brake: number; steer: number; boost: boolean; }

export interface RaceConfig {
  mode: ModeId;
  env: EnvId;
  title: string;
  lapLength: number;          // metres
  laps: number;
  density: number;            // traffic vehicles per 100 m
  aiSpeed: number;            // m/s
  rivals: Personality[];
  rewardScale: number;
  raceId?: string;
  trackId?: string;
  checkpoints?: number;
  startTime?: number;         // time trial clock, seconds
  checkpointBonus?: number;
  medals?: { gold: number; silver: number; bronze: number };
  seed?: number;
}

export interface RaceResult {
  mode: ModeId; raceId?: string; trackId?: string; env: EnvId; title: string;
  finished: boolean; position: number; racers: number; time: number; distance: number;
  coins: number; nearMisses: number; crashes: number; topSpeed: number; medal: Medal;
}
