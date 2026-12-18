export interface Box { s: number; x: number; len: number; wid: number; }
/** Axis-aligned overlap in road space (s = along road, x = across). */
export const overlaps = (a: Box, b: Box) =>
  Math.abs(a.s - b.s) < (a.len + b.len) / 2 && Math.abs(a.x - b.x) < (a.wid + b.wid) / 2;
