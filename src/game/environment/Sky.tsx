import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, BufferAttribute, BufferGeometry, Color, Group } from 'three';
import type { EnvTheme } from '../../data/tracks';
import { rng } from '../../utils/math';

function ridge(radius: number, height: number, seed: number) {
  const r = rng(seed), seg = 90, pos: number[] = [];
  const h = Array.from({ length: seg }, () => (8 + r() * 30) * height);
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2, j = (i + 1) % seg;
    const p = (ang: number, y: number) => [Math.sin(ang) * radius, y, Math.cos(ang) * radius];
    pos.push(...p(a, -20), ...p(b, -20), ...p(a, h[i]), ...p(b, -20), ...p(b, h[j]), ...p(a, h[i]));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  return g;
}

export function Sky({ theme }: { theme: EnvTheme }) {
  const group = useRef<Group>(null);
  const uniforms = useMemo(() => ({
    top: { value: new Color(theme.skyTop) }, mid: { value: new Color(theme.skyMid) }, low: { value: new Color(theme.skyLow) },
    sun: { value: new Color(theme.sun) }, sunY: { value: theme.sunHeight }, stars: { value: theme.night ? 1 : 0 },
  }), [theme]);
  const geos = useMemo(() => [ridge(560, theme.ridgeHeight * 1.5, 7), ridge(500, theme.ridgeHeight * 0.7, 11)], [theme]);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  const far = useMemo(() => new Color(theme.ridge).lerp(new Color(theme.skyLow), 0.45), [theme]);
  useFrame(({ camera }) => group.current?.position.set(camera.position.x, 0, camera.position.z));
  return (
    <group ref={group}>
      <mesh key={theme.name} renderOrder={-2}>
        <sphereGeometry args={[700, 24, 16]} />
        <shaderMaterial side={BackSide} depthWrite={false} fog={false} uniforms={uniforms}
          vertexShader={`varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
          fragmentShader={`varying vec3 d; uniform vec3 top, mid, low, sun; uniform float sunY, stars;
            void main(){
              float y = d.y;
              vec3 c = y < 0.16 ? mix(low, mid, smoothstep(0.0, 0.16, y)) : mix(mid, top, smoothstep(0.16, 0.55, y));
              vec2 p = vec2(atan(d.x, -d.z), y - sunY);
              float r = length(p);
              float stripe = (p.y < 0.01 && fract(p.y * 55.0) < 0.35) ? 0.0 : 1.0;
              c = mix(c, sun, smoothstep(0.125, 0.12, r) * stripe);
              c += sun * 0.25 * exp(-r * 7.0);
              float h = fract(sin(dot(floor(d.xy * 260.0), vec2(12.9898, 78.233))) * 43758.5453);
              c += stars * step(0.997, h) * step(0.2, y);
              gl_FragColor = vec4(c, 1.0);
              #include <colorspace_fragment>
            }`} />
      </mesh>
      <mesh geometry={geos[0]} renderOrder={-1}><meshBasicMaterial color={far} fog={false} side={2} /></mesh>
      <mesh geometry={geos[1]}><meshBasicMaterial color={theme.ridge} fog={false} side={2} /></mesh>
    </group>
  );
}
