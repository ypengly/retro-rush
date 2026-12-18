import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, InstancedMesh, Object3D } from 'three';
import type { EnvId, Quality } from '../../types';
import type { EnvTheme } from '../../data/tracks';
import { session } from '../../stores/gameStore';
import { hash } from '../../utils/math';
import { bendX, bendY } from './EnvironmentManager';
import { box, cone, cyl, flatMat, merge, rock } from './geometry';

interface Layer { geo: () => BufferGeometry; spacing: number; near: number; spread: number; side: -1 | 0 | 1; scale: [number, number]; face?: boolean; }

const pine = () => merge([cyl(0.25, 0.35, 1.6, '#6b4a2b', 0, 0.8), cone(1.9, 3, '#2f7d3b', 2.8), cone(1.4, 2.6, '#3b9447', 4.2)]);
const oak = () => merge([cyl(0.3, 0.4, 2.2, '#7a5230', 0, 1.1), rock(1.9, '#57a63a', 0, 3.3), rock(1.2, '#6cbb45', 1.1, 2.8)]);
const bush = () => merge([rock(0.8, '#3f8a34', 0, 0.4), rock(0.55, '#4c9b3d', 0.7, 0.3)]);
const cactus = () => merge([cyl(0.35, 0.4, 3.4, '#3f8f4a', 0, 1.7), box(1.6, 0.35, 0.35, '#3f8f4a', 0.6, 1.8), cyl(0.22, 0.22, 1.3, '#3f8f4a', 1.3, 2.4)]);
const boulder = () => merge([rock(1.4, '#a8673e', 0, 0.7), rock(0.8, '#bd7a4a', 1.2, 0.4)]);
const palm = () => merge([cyl(0.18, 0.3, 4.6, '#9a7448', 0, 2.3), box(3.6, 0.12, 0.8, '#2e9e57', 0, 4.7), box(0.8, 0.12, 3.6, '#35ad62', 0, 4.75), rock(0.45, '#2e9e57', 0, 4.8)]);
const tower = (body: string, lit: string) => () => {
  const parts = [box(6, 18, 6, body, 0, 9)];
  for (let y = 2; y < 17; y += 2.4) parts.push(box(6.1, 0.7, 4.8, lit, 0, y), box(4.8, 0.7, 6.1, lit, 0, y));
  return merge(parts);
};
const house = () => merge([box(3.4, 2.2, 3, '#e8d7b0', 0, 1.1), cone(2.9, 1.8, '#b9442f', 3.1, 4)]);
const lamp = () => merge([cyl(0.1, 0.14, 6, '#6d7280', 0, 3), box(1.6, 0.12, 0.2, '#6d7280', 0, 6), box(0.5, 0.2, 0.4, '#fff2a8', 0.7, 5.9), box(0.5, 0.2, 0.4, '#fff2a8', -0.7, 5.9)]);
const post = () => merge([box(0.14, 0.9, 0.14, '#f4f1e8', 0, 0.45), box(0.18, 0.2, 0.18, '#e8412c', 0, 0.85)]);
const sign = () => merge([box(0.2, 3, 0.2, '#777', -1.4, 1.5), box(0.2, 3, 0.2, '#777', 1.4, 1.5), box(4, 1.8, 0.2, '#1f7a52', 0, 3.6), box(3.2, 0.3, 0.25, '#f4f1e8', 0, 4), box(2.2, 0.3, 0.25, '#f4f1e8', 0, 3.3)]);
const snow = () => merge([cone(5, 9, '#6d7688', 4.5, 6), cone(2.3, 4, '#eef2f7', 7.2, 6)]);

const common: Layer[] = [
  { geo: post, spacing: 12, near: 9.8, spread: 0, side: 0, scale: [1, 1] },
  { geo: sign, spacing: 320, near: 12, spread: 1, side: 1, scale: [1, 1] },
];
const LAYERS: Record<EnvId, Layer[]> = {
  countryside: [{ geo: pine, spacing: 9, near: 13, spread: 40, side: 0, scale: [0.8, 1.6] }, { geo: oak, spacing: 17, near: 14, spread: 30, side: 0, scale: [0.8, 1.4] }, { geo: bush, spacing: 6, near: 11, spread: 18, side: 0, scale: [0.6, 1.4] }, { geo: house, spacing: 110, near: 22, spread: 30, side: 0, scale: [1, 1.5] }],
  sunset: [{ geo: oak, spacing: 14, near: 13, spread: 35, side: 0, scale: [0.8, 1.5] }, { geo: palm, spacing: 31, near: 12, spread: 8, side: 0, scale: [1, 1.5] }, { geo: bush, spacing: 7, near: 11, spread: 20, side: 0, scale: [0.6, 1.3] }],
  desert: [{ geo: cactus, spacing: 15, near: 12, spread: 40, side: 0, scale: [0.7, 1.6] }, { geo: boulder, spacing: 13, near: 13, spread: 45, side: 0, scale: [0.5, 2] }, { geo: boulder, spacing: 90, near: 50, spread: 60, side: 0, scale: [5, 9] }],
  mountain: [{ geo: pine, spacing: 6, near: 11, spread: 30, side: 1, scale: [0.9, 1.8] }, { geo: boulder, spacing: 11, near: 11, spread: 2, side: -1, scale: [0.8, 2.2] }, { geo: snow, spacing: 80, near: 70, spread: 80, side: 1, scale: [2, 4] }],
  coast: [{ geo: palm, spacing: 13, near: 10.5, spread: 3, side: 1, scale: [0.9, 1.4] }, { geo: house, spacing: 26, near: 16, spread: 25, side: -1, scale: [1, 1.6] }, { geo: palm, spacing: 19, near: 12, spread: 30, side: -1, scale: [0.8, 1.3] }],
  city: [{ geo: tower('#3a3166', '#ffd86b'), spacing: 15, near: 18, spread: 30, side: 0, scale: [0.8, 2.2] }, { geo: tower('#1f3b5c', '#5ef2ff'), spacing: 23, near: 24, spread: 45, side: 0, scale: [1, 2.6] }, { geo: tower('#4a2352', '#ff6ac1'), spacing: 31, near: 20, spread: 25, side: 0, scale: [0.6, 1.6] }, { geo: lamp, spacing: 28, near: 10.4, spread: 0, side: 0, scale: [1, 1] }],
};

const tmp = new Object3D();
function Props({ layer, theme, count }: { layer: Layer; theme: EnvTheme; count: number }) {
  const ref = useRef<InstancedMesh>(null);
  const geo = useMemo(layer.geo, [layer]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(() => {
    const m = ref.current, w = session.world;
    if (!m || !w) return;
    const s = w.player.s, base = Math.floor((s - 20) / layer.spacing);
    for (let i = 0; i < count; i++) {
      // the same slot always produces the same prop, so scenery stays put as you pass
      const k = base + i, h1 = hash(k * 3.1 + layer.near), h2 = hash(k * 7.7 + layer.spacing), h3 = hash(k * 1.3 + 5);
      const d = k * layer.spacing + h1 * layer.spacing * 0.7 - s;
      let side = layer.side || (h2 < 0.5 ? -1 : 1);
      if (theme.sea && layer.side === 0 && layer.spread > 0) side = -1;
      const off = layer.near + Math.pow(h3, 1.3) * layer.spread;
      tmp.position.set(side * off + bendX(s, d, theme), bendY(s, d, theme), -d);
      tmp.scale.setScalar(layer.scale[0] + h2 * (layer.scale[1] - layer.scale[0]));
      tmp.rotation.set(0, layer.spread > 2 ? h1 * 6.28 : side < 0 ? 0 : Math.PI, 0);
      if (layer.geo === sign) tmp.rotation.y = 0;
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, flatMat, count]} frustumCulled={false} />;
}

export function Terrain({ theme, env, quality }: { theme: EnvTheme; env: EnvId; quality: Quality }) {
  const range = quality === 'high' ? 420 : quality === 'medium' ? 300 : 200;
  const layers = useMemo(() => [...LAYERS[env], ...common].filter((l) => !(theme.sea && l.geo === sign)), [env, theme]);
  return <>{layers.map((l, i) => <Props key={`${env}-${i}-${quality}`} layer={l} theme={theme} count={Math.max(1, Math.ceil(range / l.spacing))} />)}</>;
}
