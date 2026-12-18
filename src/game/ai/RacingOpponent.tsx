import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { session } from '../../stores/gameStore';
import { bendX, bendY } from '../environment/EnvironmentManager';
import { Motorcycle, type BikeHandle } from '../motorcycle/Motorcycle';

const COLORS = ['#ffb300', '#2ecc71', '#2747d9', '#ff4f9a', '#7b5cff', '#00b8a9'];
const MODELS = ['phantom', 'thunder', 'velocity', 'night', 'shadow', 'street'];

export function RacingOpponent({ index }: { index: number }) {
  const ref = useRef<BikeHandle>(null);
  useFrame((_, dt) => {
    const w = session.world, h = ref.current, r = w?.racers[index];
    if (!w || !h) return;
    h.group.visible = !!r && r.s - w.player.s < 400 && r.s - w.player.s > -20;
    if (!r || !h.group.visible) return;
    const d = r.s - w.player.s;
    h.group.position.set(r.x + bendX(w.player.s, d, w.theme), bendY(w.player.s, d, w.theme), -d);
    h.group.rotation.set(0, -r.vx * 0.012, -r.lean);
    h.spin(r.v * Math.min(dt, 0.05));
  });
  return <Motorcycle ref={ref} color={COLORS[index % 6]} suit={['#f4f1e8', '#3b2f55', '#5a2a2a'][index % 3]} model={MODELS[index % 6]} />;
}
