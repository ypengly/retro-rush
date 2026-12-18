import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment } from '@react-three/drei';
import { useState } from 'react';
import { BIKES, PAINTS, getBike, statBars } from '../../data/motorcycles';
import { useGame } from '../../stores/gameStore';
import { usePlayer } from '../../stores/playerStore';
import { useSettings } from '../../stores/settingsStore';
import { Motorcycle } from '../../game/motorcycle/Motorcycle';
import { Btn, Coin, StatBar, Screen } from '../ui';
import { t } from '../../utils/i18n';

export function BikeViewer({ id, color, className = '' }: { id: string; color: string; className?: string }) {
  const q = useSettings((s) => s.quality);
  return (
    <div className={`touch-none ${className}`}>
      <Canvas dpr={q === 'low' ? 1 : [1, 1.6]} camera={{ position: [3.2, 1.6, 3.6], fov: 38 }}>
        <hemisphereLight args={['#ffffff', '#443366', 1.2]} />
        <directionalLight position={[4, 6, 3]} intensity={2.2} />
        <directionalLight position={[-4, 2, -3]} intensity={1.2} color="#ff6ac1" />
        <group scale={1.2}><Motorcycle color={color} model={id} /></group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><circleGeometry args={[2.6, 48]} /><meshStandardMaterial color="#1b1238" roughness={0.6} /></mesh>
        <ContactShadows position={[0, 0, 0]} opacity={0.6} scale={8} blur={2.4} far={3} />
        <OrbitControls enablePan={false} minDistance={3} maxDistance={9} maxPolarAngle={Math.PI / 2.05} autoRotate autoRotateSpeed={1.2} target={[0, 0.8, 0]} />
        <Environment preset="city" environmentIntensity={0.25} />
      </Canvas>
    </div>
  );
}

function BikeActions({ id }: { id: string }) {
  const p = usePlayer(), bike = getBike(id), owned = p.unlocked.includes(id);
  const toast = useGame((s) => s.toast);
  if (!owned) return <Btn variant="gold" disabled={p.coins < bike.price} onClick={() => p.buy(id) && toast(`${bike.name} unlocked!`)}>{t('unlock')} · {bike.price.toLocaleString()}</Btn>;
  return p.selected === id ? <Btn variant="ghost" disabled>{t('equipped')}</Btn> : <Btn onClick={() => p.select(id)}>{t('equip')}</Btn>;
}

export function Garage() {
  const p = usePlayer();
  const [id, setId] = useState(p.selected);
  const bike = getBike(id), color = p.colors[id] ?? bike.color, owned = p.unlocked.includes(id);
  return (
    <Screen title={t('garage')} wide back="menu" right={<Coin n={p.coins} />}>
      <div className="grid h-full gap-3 md:grid-cols-[1fr_340px]">
        <div className="panel relative min-h-56 overflow-hidden">
          <BikeViewer id={id} color={color} className="absolute inset-0" />
          <div className="pointer-events-none absolute left-3 top-2 text-[11px] uppercase tracking-widest text-white/60">Drag to rotate · scroll or pinch to zoom</div>
        </div>
        <div className="panel flex flex-col gap-3 p-3">
          <div><div className="text-2xl uppercase">{bike.name}</div><div className="text-xs text-white/65">{bike.blurb}</div></div>
          <div className="space-y-1.5">{statBars(bike.stats).map(([l, v, tx]) => <StatBar key={l} label={l} v={v} text={tx} />)}</div>
          <div>
            <div className="mb-1 text-[11px] uppercase tracking-widest text-white/65">Paint {!owned && '(unlock to paint)'}</div>
            <div className="flex flex-wrap gap-1.5">{PAINTS.map((c) => <button key={c} disabled={!owned} onClick={() => p.paint(id, c)} aria-label={c} className={`h-7 w-7 rounded-full border-2 disabled:opacity-40 ${color === c ? 'border-white scale-110' : 'border-white/25'}`} style={{ background: c }} />)}</div>
          </div>
          <div className="mt-auto flex flex-wrap gap-2"><BikeActions id={id} /></div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {BIKES.map((b) => <button key={b.id} onClick={() => setId(b.id)} className={`shrink-0 rounded border px-2 py-1 text-[10px] uppercase ${b.id === id ? 'border-neon bg-neon/25' : 'border-white/20 bg-black/30'}`}>{p.unlocked.includes(b.id) ? '' : '🔒 '}{b.name}</button>)}
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function Collection() {
  const p = usePlayer();
  return (
    <Screen title={t('collection')} wide right={<Coin n={p.coins} />}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BIKES.map((b) => {
          const owned = p.unlocked.includes(b.id);
          return (
            <div key={b.id} className={`panel flex flex-col gap-2 p-3 ${p.selected === b.id ? '!border-sun' : ''}`}>
              <div className="flex items-center gap-2"><span className="h-4 w-4 rounded-full" style={{ background: p.colors[b.id] ?? b.color }} /><span className="uppercase">{b.name}</span>{!owned && <span className="digital ml-auto text-[10px] text-sun">{b.price.toLocaleString()}</span>}</div>
              <div className="space-y-1">{statBars(b.stats).map(([l, v, tx]) => <StatBar key={l} label={l} v={v} text={tx} />)}</div>
              <div className="mt-auto flex gap-2"><BikeActions id={b.id} /></div>
            </div>
          );
        })}
      </div>
    </Screen>
  );
}
