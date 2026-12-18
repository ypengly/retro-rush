import type { Bike } from '../types';
/** topSpeed km/h, accel and braking m/s², handling and stability 0..1 */
const b = (id: string, name: string, price: number, color: string, topSpeed: number, accel: number, handling: number, braking: number, stability: number, blurb: string): Bike =>
  ({ id, name, price, color, blurb, stats: { topSpeed, accel, handling, braking, stability } });

export const BIKES: Bike[] = [
  b('street', 'Street Runner', 0, '#e8412c', 195, 11, 0.5, 20, 0.4, 'Honest first bike. Forgiving and predictable.'),
  b('phantom', 'Road Phantom', 700, '#7b5cff', 210, 12, 0.66, 22, 0.42, 'Light and flickable in heavy traffic.'),
  b('thunder', 'Thunder X', 1600, '#ffb300', 225, 15.5, 0.55, 23, 0.5, 'Explosive launch off the line.'),
  b('night', 'Night Rider', 2800, '#2747d9', 235, 13, 0.72, 27, 0.6, 'Strong brakes and calm manners.'),
  b('velocity', 'Velocity GT', 4500, '#00b8a9', 260, 14.5, 0.62, 26, 0.64, 'Long-legged highway sprinter.'),
  b('desert', 'Desert Wolf', 6500, '#c8762c', 248, 15, 0.7, 28, 0.95, 'Shrugs off contact. Hard to unsettle.'),
  b('shadow', 'Shadow 900', 9500, '#30343f', 280, 17, 0.78, 29, 0.66, 'Serious speed for serious riders.'),
  b('legend', 'Highway Legend', 15000, '#f4f1e8', 300, 18, 0.92, 32, 0.85, 'The machine every rider dreams of.'),
];
export const getBike = (id: string) => BIKES.find((x) => x.id === id) ?? BIKES[0];
export const PAINTS = ['#e8412c', '#ffb300', '#2ecc71', '#00b8a9', '#2747d9', '#7b5cff', '#ff4f9a', '#f4f1e8', '#30343f', '#c8762c'];
export const statBars = (s: Bike['stats']): [string, number, string][] => [
  ['stat.speed', (s.topSpeed - 150) / 150, `${s.topSpeed} km/h`],
  ['stat.accel', s.accel / 18, s.accel.toFixed(1)],
  ['stat.handling', s.handling, `${Math.round(s.handling * 100)}`],
  ['stat.braking', s.braking / 32, `${s.braking}`],
  ['stat.stability', s.stability, `${Math.round(s.stability * 100)}`],
];
