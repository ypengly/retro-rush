import { useSettings } from '../stores/settingsStore';
/** Add a language by adding a dictionary with the same keys. */
const en = {
  play: 'Play', career: 'Career Mode', endless: 'Endless Race', timetrial: 'Time Trial', garage: 'Garage', collection: 'Motorcycle Collection',
  settings: 'Settings', howto: 'How to Play', achievements: 'Achievements', achievement: 'Achievement', back: 'Back', main: 'Main Menu',
  resume: 'Resume', restart: 'Restart', again: 'Race Again', next: 'Next Race', paused: 'Paused', start: 'Start', equip: 'Equip', equipped: 'Equipped', unlock: 'Unlock', locked: 'Locked',
  'stat.speed': 'Max speed', 'stat.accel': 'Acceleration', 'stat.handling': 'Handling', 'stat.braking': 'Braking', 'stat.stability': 'Stability',
  'hud.lap': 'Lap', 'hud.pos': 'Position', 'hud.dist': 'Distance', 'hud.time': 'Time', 'hud.left': 'Time left', 'hud.boost': 'Boost',
  'toast.nearMiss': 'Near miss!', 'toast.finalLap': 'Final lap!', 'toast.checkpoint': 'Checkpoint',
  'reward.pickups': 'Coins collected', 'reward.place': 'Race reward', 'reward.distance': 'Distance reward', 'reward.medal': 'Medal reward',
  'reward.nearMiss': 'Near-miss bonus', 'reward.clean': 'Clean ride bonus', 'reward.first': 'First clear bonus', 'reward.champion': 'Championship bonus',
  'act.accelerate': 'Accelerate', 'act.brake': 'Brake', 'act.left': 'Steer left', 'act.right': 'Steer right', 'act.boost': 'Boost', 'act.pause': 'Pause', 'act.restart': 'Restart',
};
export type Key = keyof typeof en;
const DICTS: Record<string, typeof en> = { en };
export const t = (k: string) => (DICTS[useSettings.getState().language] ?? en)[k as Key] ?? k;
