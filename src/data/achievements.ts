export interface Achievement { id: string; name: string; desc: string; }
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'firstRace', name: 'First Race', desc: 'Finish any race.' },
  { id: 'firstWin', name: 'First Victory', desc: 'Win a race against rivals.' },
  { id: 'explorer', name: 'Highway Explorer', desc: 'Ride in all six environments.' },
  { id: 'speedDemon', name: 'Speed Demon', desc: 'Reach 250 km/h.' },
  { id: 'collector', name: 'Coin Collector', desc: 'Pick up 500 coins on the road, in total.' },
  { id: 'perfectTrial', name: 'Perfect Time Trial', desc: 'Earn a gold medal.' },
  { id: 'champion', name: 'Championship Winner', desc: 'Complete a championship.' },
  { id: 'survivor', name: 'Endless Survivor', desc: 'Ride 5 km in one endless run.' },
];
