import type { Medal, RaceConfig } from '../../types';
export const medalFor = (time: number, m: RaceConfig['medals']): Medal =>
  !m ? null : time <= m.gold ? 'gold' : time <= m.silver ? 'silver' : time <= m.bronze ? 'bronze' : null;
export const checkpointPositions = (cfg: RaceConfig) =>
  Array.from({ length: (cfg.checkpoints ?? 1) - 1 }, (_, i) => (cfg.lapLength / cfg.checkpoints!) * (i + 1));
