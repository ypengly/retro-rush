export const CFG = {
  lanes: 4,
  laneWidth: 3.6,
  roadHalf: 7.2,
  edgeLimit: 10.5,          // hard barrier
  step: 1 / 60,
  trafficPool: 48,
  coinPool: 40,
  boostDrain: 0.34,
  boostRegen: 0.035,
  boostMinStart: 0.15,
  boostSpeed: 1.2,
  boostAccel: 1.9,
  endlessLives: 3,
};
export const laneX = (lane: number) => -CFG.roadHalf + CFG.laneWidth * (lane + 0.5);
