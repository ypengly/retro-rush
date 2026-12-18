export type GameEvent =
  | { type: 'count'; n: number } | { type: 'go' } | { type: 'crash' } | { type: 'coin' }
  | { type: 'nearMiss' } | { type: 'boost' } | { type: 'lap'; lap: number } | { type: 'checkpoint'; bonus: number }
  | { type: 'milestone'; km: number } | { type: 'finish' } | { type: 'fail' };
