import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { session, useGame } from '../stores/gameStore';
import { usePlayer } from '../stores/playerStore';
import { useSettings } from '../stores/settingsStore';
import { getBike } from '../data/motorcycles';
import { tick, fx } from './engine/GameLoop';
import { followCamera } from './camera/FollowCamera';
import { Highway } from './environment/Highway';
import { Motorcycle, type BikeHandle } from './motorcycle/Motorcycle';
import { RacingOpponent } from './ai/RacingOpponent';
import { Traffic } from './traffic/TrafficVehicle';
import { Effects } from './Effects';

/** Runs the simulation first each frame, then places the player and camera. */
function Player() {
  const ref = useRef<BikeHandle>(null);
  const run = useRef(-1);
  const bikeId = usePlayer((s) => s.selected);
  const color = usePlayer((s) => s.colors[s.selected]) ?? getBike(bikeId).color;
  useFrame(({ camera, clock }, delta) => {
    tick(delta);
    const w = session.world, h = ref.current;
    if (!w || !h) return;
    const p = w.player, dt = Math.min(delta, 0.05), paused = useGame.getState().paused;
    const snap = run.current !== session.runId;
    run.current = session.runId;
    const attract = w.cfg.mode === 'attract';
    h.group.position.set(p.x, 0, 0);
    h.group.rotation.set(p.boosting ? 0.05 : 0, -p.vx * 0.016, -p.lean);
    h.group.visible = attract || p.invuln <= 0.5 || Math.floor(clock.elapsedTime * 12) % 2 === 0;
    if (!paused) h.spin(p.v * dt);
    h.brake(p.braking);
    h.flame(p.boosting, clock.elapsedTime);
    const cam = camera as PerspectiveCamera;
    if (attract) {
      // slow cinematic orbit behind the menu
      const a = Math.sin(clock.elapsedTime * 0.13) * 1.1;
      cam.fov = cam.aspect < 1 ? 70 : 48;
      cam.position.set(p.x + Math.sin(a) * 7, 2.1, Math.cos(a) * 6.5);
      cam.lookAt(p.x - (cam.aspect > 1.2 ? 2.6 : 0), cam.aspect < 1 ? 2.2 : 1.2, -3);
      cam.updateProjectionMatrix();
    } else if (!paused) followCamera(cam, p, dt, { sens: useSettings.getState().cameraSens, shake: fx.shake, snap, time: clock.elapsedTime });
  });
  return <Motorcycle ref={ref} color={color} model={bikeId} />;
}

export function GameCanvas() {
  const env = useGame((s) => s.env);
  const quality = useSettings((s) => s.quality);
  const rivals = useGame((s) => s.config?.rivals.length ?? 0);
  return (
    <Canvas
      key={quality === 'high' ? 'aa' : 'fast'}
      dpr={quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.4] : 0.85}
      gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
      camera={{ fov: 60, near: 0.3, far: 1600, position: [0, 3.3, 6.2] }}
    >
      <Player />
      <Highway env={env} quality={quality} />
      <Traffic />
      {Array.from({ length: rivals }, (_, i) => <RacingOpponent key={i} index={i} />)}
      <Effects low={quality === 'low'} />
    </Canvas>
  );
}
