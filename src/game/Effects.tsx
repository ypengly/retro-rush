import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments, MeshBasicMaterial, Object3D, TorusGeometry } from 'three';
import { session } from '../stores/gameStore';
import { CFG } from './engine/GameConfig';
import { bendX, bendY } from './environment/EnvironmentManager';
import { box, flatMat, merge } from './environment/geometry';

const tmp = new Object3D();

function Coins() {
  const ref = useRef<InstancedMesh>(null);
  const [geo, mat] = useMemo(() => [new TorusGeometry(0.42, 0.14, 8, 16), new MeshBasicMaterial({ color: '#ffd23f' })], []);
  useFrame(({ clock }) => {
    const w = session.world, m = ref.current;
    if (!w || !m) return;
    w.coins.forEach((c, i) => {
      const d = c.s - w.player.s;
      tmp.position.set(c.x + bendX(w.player.s, d, w.theme), 1 + bendY(w.player.s, d, w.theme), -d);
      tmp.rotation.set(0, clock.elapsedTime * 4 + i * 0.5, 0);
      tmp.scale.setScalar(c.active && d < 300 ? 1 : 0);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, CFG.coinPool]} frustumCulled={false} />;
}

/** Dust when off the road, smoke from the exhaust. Fixed pool, recycled in order. */
function Particles({ count }: { count: number }) {
  const ref = useRef<InstancedMesh>(null);
  const pool = useMemo(() => Array.from({ length: count }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, size: 0, dust: false })), [count]);
  const next = useRef(0), clock = useRef(0);
  const meshes = useRef<InstancedMesh>(null);
  useFrame((_, delta) => {
    const w = session.world, m = ref.current, dustMesh = meshes.current;
    if (!w || !m || !dustMesh) return;
    const p = w.player, dt = Math.min(delta, 0.05);
    const emit = (dust: boolean) => {
      const q = pool[next.current++ % count];
      Object.assign(q, { life: 1, dust, x: p.x + (dust ? (Math.random() - 0.5) * 0.9 : Math.random() < 0.5 ? -0.22 : 0.22), y: dust ? 0.15 : 0.55, z: 1.15, vx: (Math.random() - 0.5) * (dust ? 3 : 0.6), vy: Math.random() * (dust ? 2 : 0.7), size: dust ? 0.22 : 0.05 });
    };
    if ((clock.current += dt) > 0.035) {
      clock.current = 0;
      if (p.offroad && p.v > 6) { emit(true); emit(true); }
      else if (p.v > 2 && p.v < 30) emit(false);
    }
    pool.forEach((q, i) => {
      q.life = Math.max(0, q.life - dt * 2);
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += Math.min(14, p.v * 0.35) * dt;
      tmp.position.set(q.x, q.y, q.z); tmp.rotation.set(q.life * 3, i, 0);
      tmp.scale.setScalar(q.life > 0 ? q.size * (2 - q.life) : 0);
      tmp.updateMatrix();
      (q.dust ? dustMesh : m).setMatrixAt(i, tmp.matrix);
      tmp.scale.setScalar(0); tmp.updateMatrix();
      (q.dust ? m : dustMesh).setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = dustMesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#d8d8e0" transparent opacity={0.35} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={meshes} args={[undefined, undefined, count]} frustumCulled={false}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#c9a066" transparent opacity={0.6} depthWrite={false} /></instancedMesh>
    </>
  );
}

function SpeedLines({ count }: { count: number }) {
  const [lines, seeds] = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 6), 3));
    const mat = new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
    const l = new LineSegments(g, mat);
    l.frustumCulled = false;
    return [l, Array.from({ length: count }, () => ({ a: Math.random() * Math.PI * 2, r: 3.5 + Math.random() * 6, z: -Math.random() * 40 }))];
  }, [count]);
  useEffect(() => () => { lines.geometry.dispose(); (lines.material as LineBasicMaterial).dispose(); }, [lines]);
  useFrame(({ camera }, delta) => {
    const w = session.world;
    if (!w) return;
    const p = w.player, fast = Math.max(0, (p.v - 42) / 40) + (p.boosting ? 0.6 : 0);
    (lines.material as LineBasicMaterial).opacity = Math.min(0.55, fast * 0.45);
    const a = lines.geometry.attributes.position as BufferAttribute, arr = a.array as Float32Array;
    seeds.forEach((s, i) => {
      s.z += p.v * Math.min(delta, 0.05) * 1.4;
      if (s.z > 4) s.z -= 44;
      const x = camera.position.x + Math.cos(s.a) * s.r, y = camera.position.y + Math.sin(s.a) * s.r * 0.6;
      arr.set([x, y, s.z, x, y, s.z - 1 - fast * 3], i * 6);
    });
    a.needsUpdate = true;
  });
  return <primitive object={lines} />;
}

/** Start line, checkpoint arches and the chequered finish. */
function Gates() {
  const group = useRef<Group>(null);
  const [finish, check] = useMemo(() => {
    const arch = (checker: boolean) => {
      const parts = [box(0.5, 6, 0.5, '#d9dbe3', -9.4, 3), box(0.5, 6, 0.5, '#d9dbe3', 9.4, 3)];
      for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++)
        parts.push(box(0.95, 0.6, 0.3, checker ? ((i + j) % 2 ? '#101014' : '#f4f1e8') : i % 2 ? '#ffb300' : '#e8412c', -9.02 + i * 0.95, 5.5 + j * 0.6));
      return merge(parts);
    };
    return [arch(true), arch(false)];
  }, []);
  useFrame(() => {
    const w = session.world, g = group.current;
    if (!w || !g) return;
    const c = w.cfg, s = w.player.s;
    const every = c.mode === 'timetrial' ? c.lapLength / c.checkpoints! : c.mode === 'endless' ? 1000 : c.lapLength;
    let at = isFinite(every) ? Math.max(1, Math.ceil((s - 8) / every)) * every : Infinity;
    if (c.mode === 'attract') at = Infinity;
    const d = at - s;
    g.visible = d < 420;
    if (!g.visible) return;
    g.position.set(bendX(s, d, w.theme), bendY(s, d, w.theme), -d);
    const last = c.mode !== 'endless' && at >= w.raceLength - 1;
    g.children[0].visible = last;
    g.children[1].visible = !last;
  });
  return (
    <group ref={group}>
      <mesh geometry={finish} material={flatMat} />
      <mesh geometry={check} material={flatMat} />
    </group>
  );
}

export function Effects({ low }: { low: boolean }) {
  return (
    <>
      <Coins />
      <Gates />
      <Particles count={low ? 16 : 48} />
      {!low && <SpeedLines count={70} />}
    </>
  );
}
