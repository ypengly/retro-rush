import type { EnvTheme } from '../../data/tracks';
/** Road shape as functions of distance. Physics and rendering share these. */
export const curveAt = (s: number, t: EnvTheme) => t.curve * (Math.sin(s / 230) + 0.5 * Math.sin(s / 97 + 1.3));
export const curveSlope = (s: number, t: EnvTheme) => t.curve * (Math.cos(s / 230) / 230 + (0.5 * Math.cos(s / 97 + 1.3)) / 97);
export const curvature = (s: number, t: EnvTheme) => -t.curve * (Math.sin(s / 230) / 52900 + (0.5 * Math.sin(s / 97 + 1.3)) / 9409);
const hillAt = (s: number, t: EnvTheme) => t.hill * Math.sin(s / 140);
/** Offset of the road d metres ahead of the player, relative to the player's heading. */
export const bendX = (s: number, d: number, t: EnvTheme) => curveAt(s + d, t) - curveAt(s, t) - curveSlope(s, t) * d;
export const bendY = (s: number, d: number, t: EnvTheme) => hillAt(s + d, t) - hillAt(s, t) - (t.hill / 140) * Math.cos(s / 140) * d;
