import { forwardRef, useEffect, useMemo, useRef, useImperativeHandle } from 'react';
import { Group, MeshStandardMaterial } from 'three';

export interface BikeHandle { group: Group; spin(dist: number): void; brake(on: boolean): void; flame(on: boolean, t: number): void; }
const SHAPES: Record<string, { fairing: number; tail: number; screen: number; bars: number }> = {
  street: { fairing: 0.6, tail: 0.6, screen: 0.2, bars: 1.15 }, phantom: { fairing: 0.8, tail: 0.85, screen: 0.3, bars: 1.05 },
  thunder: { fairing: 1, tail: 0.55, screen: 0.25, bars: 1.1 }, night: { fairing: 1.1, tail: 0.7, screen: 0.45, bars: 1.12 },
  velocity: { fairing: 1.2, tail: 0.95, screen: 0.4, bars: 0.98 }, desert: { fairing: 0.75, tail: 0.65, screen: 0.55, bars: 1.28 },
  shadow: { fairing: 1.15, tail: 1.05, screen: 0.3, bars: 0.98 }, legend: { fairing: 1.35, tail: 1.15, screen: 0.5, bars: 1.02 },
};

function Wheel({ z, r, refFn }: { z: number; r: number; refFn: (g: Group | null) => void }) {
  return (
    <group position={[0, r, z]} ref={refFn}>
      <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[r - 0.1, 0.11, 8, 20]} /><meshStandardMaterial color="#14141a" roughness={0.9} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[(i * Math.PI) / 3, 0, 0]}><boxGeometry args={[0.07, (r - 0.1) * 2, 0.05]} /><meshStandardMaterial color="#c9ccd6" metalness={0.6} roughness={0.35} /></mesh>)}
    </group>
  );
}

/** Original low-poly bike and rider, facing -z. */
export const Motorcycle = forwardRef<BikeHandle, { color: string; model?: string; rider?: boolean; suit?: string }>(function Motorcycle({ color, model = 'street', rider = true, suit = '#23252f' }, ref) {
  const root = useRef<Group>(null), wheels = useRef<(Group | null)[]>([]), flames = useRef<Group>(null);
  const shape = SHAPES[model] ?? SHAPES.street;
  const mats = useMemo(() => ({
    body: new MeshStandardMaterial({ metalness: 0.35, roughness: 0.32 }),
    dark: new MeshStandardMaterial({ color: '#1b1c24', roughness: 0.7 }),
    chrome: new MeshStandardMaterial({ color: '#c9ccd6', metalness: 0.8, roughness: 0.25 }),
    tail: new MeshStandardMaterial({ color: '#7a0d0d', emissive: '#ff2a1a', emissiveIntensity: 0.5 }),
    suit: new MeshStandardMaterial({ roughness: 0.8 }),
  }), []);
  mats.body.color.set(color);
  mats.suit.color.set(suit);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  useImperativeHandle(ref, () => ({
    group: root.current!,
    spin: (d) => wheels.current.forEach((w) => w && (w.rotation.x -= d / 0.42)),
    brake: (on) => { mats.tail.emissiveIntensity = on ? 2.4 : 0.5; },
    flame: (on, t) => { const f = flames.current; if (!f) return; f.visible = on; f.scale.z = 0.8 + Math.sin(t * 40) * 0.3; },
  }), [mats]);

  const B = (p: [number, number, number], s: [number, number, number], m: MeshStandardMaterial, rx = 0, rz = 0) => (
    <mesh position={p} rotation={[rx, 0, rz]} material={m}><boxGeometry args={s} /></mesh>
  );
  return (
    <group ref={root}>
      <Wheel z={-0.82} r={0.42} refFn={(g) => (wheels.current[0] = g)} />
      <Wheel z={0.78} r={0.44} refFn={(g) => (wheels.current[1] = g)} />
      {B([0, 0.55, -0.02], [0.34, 0.36, 0.78], mats.dark)}
      {B([0, 0.48, 0.05], [0.42, 0.22, 0.42], mats.chrome)}
      {B([0, 0.9, -0.2], [0.44, 0.3, 0.66], mats.body, 0.08)}
      {B([0, 0.82, -0.7], [0.36 * shape.fairing, 0.5, 0.42], mats.body, -0.35)}
      {B([0, 1.12, -0.82], [0.3, shape.screen, 0.06], mats.chrome, 0.5)}
      {B([0, 0.56, -0.42], [0.46 * shape.fairing, 0.34, 0.5], mats.body, -0.1)}
      {B([0, 0.84, 0.38], [0.3, 0.14, 0.6], mats.dark)}
      {B([0, 0.95, 0.75], [0.34, 0.2, 0.55 * shape.tail], mats.body, 0.3)}
      {B([0, 0.96, 0.76 + 0.3 * shape.tail], [0.22, 0.09, 0.05], mats.tail)}
      {B([0, shape.bars, -0.62], [0.82, 0.07, 0.07], mats.dark)}
      {[-0.14, 0.14].map((x) => <group key={x}>{B([x, 0.72, -0.78], [0.06, 0.75, 0.06], mats.chrome, 0.42)}</group>)}
      {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0.55, 0.82]} rotation={[Math.PI / 2 - 0.15, 0, 0]} material={mats.chrome}><cylinderGeometry args={[0.085, 0.07, 0.8, 8]} /></mesh>)}
      <group ref={flames} visible={false} position={[0, 0.6, 1.28]}>
        {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.1, 0.7, 8]} /><meshBasicMaterial color="#6fd8ff" transparent opacity={0.85} /></mesh>)}
      </group>
      {rider && (
        <group>
          {B([0, 1.3, 0.08], [0.46, 0.66, 0.3], mats.suit, -0.62)}
          {B([0, 1.36, 0.16], [0.3, 0.4, 0.1], mats.body, -0.62)}
          <mesh position={[0, 1.7, -0.22]} material={mats.body}><sphereGeometry args={[0.21, 14, 10]} /></mesh>
          {B([0, 1.71, -0.4], [0.3, 0.1, 0.08], mats.dark)}
          {[-1, 1].map((s) => (
            <group key={s}>
              {B([s * 0.29, 1.3, -0.3], [0.12, 0.12, 0.66], mats.suit, -0.35)}
              {B([s * 0.26, 0.93, 0.14], [0.17, 0.2, 0.62], mats.suit, -0.25)}
              {B([s * 0.29, 0.62, 0.02], [0.14, 0.52, 0.16], mats.suit, 0.45)}
              {B([s * 0.3, 0.38, 0.16], [0.14, 0.12, 0.28], mats.dark)}
            </group>
          ))}
        </group>
      )}
    </group>
  );
});
