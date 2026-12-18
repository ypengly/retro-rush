import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, CylinderGeometry, Group, Mesh } from 'three';
import { session } from '../../stores/gameStore';
import { CFG } from '../engine/GameConfig';
import { box, flatMat, merge, paint, rock, wheelX } from '../environment/geometry';
import { bendX, bendY } from '../environment/EnvironmentManager';
import type { VehicleKind } from './TrafficManager';

const TINTS = ['#d9402f', '#2f6fd9', '#f0b429', '#e9e6dd'];
const lights = (w: number, y: number, z: number) => [box(0.34, 0.18, 0.06, '#ff3322', -w, y, z), box(0.34, 0.18, 0.06, '#ff3322', w, y, z)];
const wheels = (x: number, zs: number[], r = 0.38) => zs.flatMap((z) => [wheelX(r, 0.3, -x, r, z), wheelX(r, 0.3, x, r, z)]);

function build(kind: VehicleKind, c: string): BufferGeometry {
  switch (kind) {
    case 'car': return merge([box(1.9, 0.6, 4.1, c, 0, 0.7), box(1.7, 0.55, 2, '#20263a', 0, 1.25, -0.1), box(1.72, 0.1, 1.7, c, 0, 1.56, -0.1), ...wheels(0.88, [-1.35, 1.35]), ...lights(0.65, 0.8, 2.08)]);
    case 'van': return merge([box(2.1, 1.7, 5, c, 0, 1.3, 0), box(1.9, 0.5, 0.06, '#20263a', 0, 1.75, 2.52), box(2.12, 0.55, 1.2, '#20263a', 0, 1.7, -1.6), ...wheels(0.98, [-1.7, 1.7], 0.42), ...lights(0.8, 0.8, 2.53)]);
    case 'truck': return merge([box(2.4, 2.6, 6.2, '#d8d5cc', 0, 2.15, 1.3), box(2.3, 2.1, 2.2, c, 0, 1.55, -3.2), box(2.32, 0.6, 1, '#20263a', 0, 2.1, -3.75), box(2.2, 0.3, 8.8, '#2a2b33', 0, 0.75, 0), box(2.42, 0.25, 6.22, c, 0, 2, 1.3), ...wheels(1.1, [-3.2, 1.8, 3.4], 0.52), ...lights(0.85, 1.05, 4.43)]);
    case 'bus': return merge([box(2.5, 2.5, 10.3, c, 0, 1.95, 0), box(2.52, 0.8, 9.2, '#20263a', 0, 2.35, 0), box(2.1, 0.8, 0.06, '#20263a', 0, 2.35, 5.16), box(2.52, 0.14, 10.32, '#f4f1e8', 0, 1.45, 0), ...wheels(1.18, [-3.6, 3.4], 0.52), ...lights(0.95, 1.2, 5.17)]);
    case 'moto': {
      const body = new CylinderGeometry(0.2, 0.26, 0.7, 7);
      return merge([box(0.3, 0.4, 1.3, c, 0, 0.75), paint(body, '#2b2d38', 0, 1.3, 0), rock(0.2, c, 0, 1.82), wheelX(0.38, 0.18, 0, 0.38, -0.75), wheelX(0.38, 0.18, 0, 0.38, 0.75), box(0.18, 0.12, 0.05, '#ff3322', 0, 0.9, 0.68)]);
    }
  }
}

export function Traffic() {
  const geos = useMemo(() => {
    const out = {} as Record<VehicleKind, BufferGeometry[]>;
    for (const k of ['car', 'van', 'truck', 'bus', 'moto'] as VehicleKind[]) out[k] = TINTS.map((c) => build(k, c));
    return out;
  }, []);
  const group = useRef<Group>(null);
  useFrame(() => {
    const w = session.world, g = group.current;
    if (!w || !g) return;
    w.traffic.pool.forEach((v, i) => {
      const m = g.children[i] as Mesh;
      const d = v.s - w.player.s;
      m.visible = v.active && d < 430;
      if (!m.visible) return;
      m.geometry = geos[v.kind][v.variant];
      m.position.set(v.x + bendX(w.player.s, d, w.theme), bendY(w.player.s, d, w.theme), -d);
      m.rotation.y = -(bendX(w.player.s, d + 3, w.theme) - bendX(w.player.s, d - 3, w.theme)) / 6;
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: CFG.trafficPool }, (_, i) => <mesh key={i} material={flatMat} geometry={geos.car[0]} visible={false} />)}
    </group>
  );
}
