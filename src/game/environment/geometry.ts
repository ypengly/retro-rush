import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Low-poly parts baked into one vertex-coloured geometry, so each prop is a single draw call. */
export function paint(g: BufferGeometry, color: string, x = 0, y = 0, z = 0) {
  const geo = g.index ? g.toNonIndexed() : g;
  geo.translate(x, y, z);
  geo.deleteAttribute('uv');
  const c = new Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new BufferAttribute(a, 3));
  return geo;
}
export const box = (w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0) => paint(new BoxGeometry(w, h, d), color, x, y, z);
export const cone = (r: number, h: number, color: string, y = 0, seg = 7) => paint(new ConeGeometry(r, h, seg), color, 0, y, 0);
export const cyl = (rt: number, rb: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 8) => paint(new CylinderGeometry(rt, rb, h, seg), color, x, y, z);
export const rock = (r: number, color: string, x = 0, y = 0, z = 0) => paint(new IcosahedronGeometry(r, 0), color, x, y, z);
export const merge = (parts: BufferGeometry[]) => mergeGeometries(parts)!;
export const wheelX = (r: number, w: number, x: number, y: number, z: number) => {
  const g = new CylinderGeometry(r, r, w, 10);
  g.rotateZ(Math.PI / 2);
  return paint(g, '#15151a', x, y, z);
};
export const flatMat = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
