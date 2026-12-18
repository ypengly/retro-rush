import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, RepeatWrapping, SRGBColorSpace } from 'three';
import type { EnvTheme } from '../../data/tracks';
import { session } from '../../stores/gameStore';
import { bendX, bendY } from './EnvironmentManager';

const SEG = 110, BACK = -24, FAR = 460;
const dist = (i: number) => BACK + (FAR - BACK) * Math.pow(i / SEG, 1.35);

/** A ribbon that follows the road bend. Vertices move; nothing is reallocated per frame. */
function strip(x0: number, x1: number, y0: number, y1: number) {
  const g = new BufferGeometry();
  const pos = new Float32Array((SEG + 1) * 6), uv = new Float32Array((SEG + 1) * 4), nor = new Float32Array((SEG + 1) * 6), idx: number[] = [];
  for (let i = 0; i <= SEG; i++) {
    nor.set([0, 1, 0, 0, 1, 0], i * 6);
    if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setIndex(idx);
  return { g, x0, x1, y0, y1 };
}

function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const TILE = 16;

export function Road({ theme }: { theme: EnvTheme }) {
  const textures = useMemo(() => {
    const road = texture(256, 256, (c) => {
      c.fillStyle = theme.night ? '#2b2b3c' : '#55565e'; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; c.fillRect((i * 97) % 256, (i * 53 + i * i) % 256, 3, 3); }
      // shoulders sit outside the four lanes (road mesh is 16 m wide, lanes are 14.4 m)
      c.fillStyle = theme.night ? '#ff4fc3' : '#f4f1e8'; c.fillRect(10, 0, 5, 256); c.fillRect(241, 0, 5, 256);
      c.fillStyle = theme.night ? '#5ef2ff' : '#ffe27a';
      for (const l of [1, 2, 3]) c.fillRect(12.8 + l * 57.6 - 2, 0, 4, 120);
    });
    const curb = texture(8, 64, (c) => { c.fillStyle = '#d93a2b'; c.fillRect(0, 0, 8, 32); c.fillStyle = '#f4f1e8'; c.fillRect(0, 32, 8, 32); });
    const ground = texture(8, 64, (c) => { c.fillStyle = theme.ground; c.fillRect(0, 0, 8, 64); c.fillStyle = theme.groundAlt; c.fillRect(0, 32, 8, 32); });
    return { road, curb, ground };
  }, [theme]);

  const parts = useMemo(() => {
    const list: { s: ReturnType<typeof strip>; map: 'road' | 'curb' | 'ground' | 'sea'; color: string; tile: number }[] = [
      { s: strip(-8, 8, 0, 0), map: 'road' as const, color: '#ffffff', tile: TILE },
      { s: strip(-9, -8, 0.05, 0.02), map: 'curb' as const, color: '#ffffff', tile: 6 },
      { s: strip(8, 9, 0.02, 0.05), map: 'curb' as const, color: '#ffffff', tile: 6 },
    ];
    for (const side of [-1, 1]) {
      const [a, b] = side < 0 ? [-260, -9] : [9, 260];
      if (theme.sea && side > 0) {
        list.push({ s: strip(9, 16, -0.05, -0.6), map: 'ground' as const, color: '#ffffff', tile: 24 });
        list.push({ s: strip(16, 420, -1.6, -1.6), map: 'sea', color: '#1d8fc4', tile: 24 });
      } else if (theme.wall && side < 0) {
        list.push({ s: strip(-13, -9, -0.05, -0.05), map: 'ground' as const, color: '#ffffff', tile: 24 });
        list.push({ s: strip(-24, -13, 16, -0.05), map: 'ground' as const, color: '#b8a58c', tile: 9 });
        list.push({ s: strip(-260, -24, 34, 16), map: 'ground' as const, color: '#8d8272', tile: 24 });
      } else list.push({ s: strip(a, b, -0.05, -0.05), map: 'ground' as const, color: '#ffffff', tile: 24 });
    }
    return list;
  }, [theme]);

  useEffect(() => () => { parts.forEach((p) => p.s.g.dispose()); Object.values(textures).forEach((t) => t.dispose()); }, [parts, textures]);

  useFrame(() => {
    const w = session.world;
    if (!w) return;
    const s = w.player.s;
    for (const { s: st, tile } of parts) {
      const pos = st.g.attributes.position as BufferAttribute, uv = st.g.attributes.uv as BufferAttribute;
      const P = pos.array as Float32Array, U = uv.array as Float32Array;
      const phase = (s % tile) / tile;
      for (let i = 0; i <= SEG; i++) {
        const d = dist(i), bx = bendX(s, d, theme), by = bendY(s, d, theme), v = d / tile + phase;
        P[i * 6] = st.x0 + bx; P[i * 6 + 1] = st.y0 + by; P[i * 6 + 2] = -d;
        P[i * 6 + 3] = st.x1 + bx; P[i * 6 + 4] = st.y1 + by; P[i * 6 + 5] = -d;
        U[i * 4] = 0; U[i * 4 + 1] = v; U[i * 4 + 2] = 1; U[i * 4 + 3] = v;
      }
      pos.needsUpdate = uv.needsUpdate = true;
    }
  });

  return (
    <group key={theme.name}>
      {parts.map((p, i) => (
        <mesh key={i} geometry={p.s.g} frustumCulled={false}>
          <meshLambertMaterial map={(textures as Record<string, CanvasTexture>)[p.map] ?? null} color={p.color} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
