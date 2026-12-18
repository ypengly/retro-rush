import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Trophy } from 'lucide-react';
import { useGame } from '../../stores/gameStore';
import { fmtDist, fmtTime, ordinal } from '../../utils/format';
import { Controls } from '../mobile-controls/MobileControls';

const Cell = ({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className={`panel px-2.5 py-1 !rounded-lg !bg-black/40 ${className}`}><div className="text-[8px] uppercase tracking-[0.25em] text-white/60 sm:text-[10px]">{label}</div><div className="digital text-base leading-tight sm:text-2xl">{children}</div></div>
);

export function Hud() {
  const h = useGame((s) => s.hud), cfg = useGame((s) => s.config), paused = useGame((s) => s.paused), pause = useGame((s) => s.pause), toasts = useGame((s) => s.toasts);
  if (!h || !cfg) return null;
  const race = h.racers > 1, endless = cfg.mode === 'endless', trial = cfg.mode === 'timetrial', low = trial && h.remaining < 8;
  return (
    <div className="pointer-events-none absolute inset-0 hud-safe">
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-1.5">
          {race && <Cell label="Position"><span className="text-sun">{ordinal(h.position)}</span><span className="text-xs text-white/60">/{h.racers}</span></Cell>}
          {race && cfg.laps > 1 && <Cell label="Lap">{h.lap}<span className="text-xs text-white/60">/{h.laps}</span></Cell>}
          {endless && <Cell label="Lives"><span className="text-neon">{'♥'.repeat(Math.max(0, h.lives))}</span><span className="text-white/25">{'♥'.repeat(Math.max(0, 3 - h.lives))}</span></Cell>}
          <Cell label="Distance">{fmtDist(h.distance).replace(' ', '')}</Cell>
        </div>
        <div className="flex gap-1.5">
          {trial && <Cell label="Remaining" className={low ? '!border-red-500 text-red-400 animate-pulse' : ''}>{fmtTime(h.remaining)}</Cell>}
          <Cell label="Time">{fmtTime(h.time)}</Cell>
          <Cell label="Coins"><span className="text-sun">{h.coins}</span></Cell>
          <button aria-label="Pause" onClick={() => pause(!paused)} className="panel pointer-events-auto grid h-11 w-11 place-items-center !bg-black/40 sm:h-14 sm:w-14"><Pause size={18} /></button>
        </div>
      </div>

      {!cfg.rivals.length && !endless && cfg.laps === 1 && <ProgressBar p={h.progress} rivals={[]} />}
      {race && <ProgressBar p={h.progress} rivals={h.rivals} />}

      <div className="absolute bottom-[max(8px,env(safe-area-inset-bottom))] left-1/2 hidden -translate-x-1/2 items-end gap-3 sm:flex">
        <Speedo speed={h.speed} boost={h.boost} boosting={h.boosting} />
      </div>
      <div className="absolute bottom-[calc(max(8px,env(safe-area-inset-bottom))+4px)] left-1/2 flex -translate-x-1/2 sm:hidden"><Speedo speed={h.speed} boost={h.boost} boosting={h.boosting} compact /></div>

      <div className="absolute left-1/2 top-[18%] flex -translate-x-1/2 flex-col items-center gap-1">
        <AnimatePresence>{toasts.map((t) => (
          <motion.div key={t.id} initial={{ y: -14, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest sm:text-base ${t.kind === 'achievement' ? 'border-sun bg-sun/90 text-black' : 'border-cyan/60 bg-black/60 text-cyan'}`}>
            {t.kind === 'achievement' && <Trophy size={16} />}{t.text}</motion.div>))}
        </AnimatePresence>
      </div>

      <AnimatePresence>{h.phase === 'countdown' && (
        <motion.div key={h.countdown} initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center">
          <div className="title-grad text-8xl italic sm:text-9xl">{h.countdown > 3 ? 'READY' : h.countdown}</div></motion.div>)}</AnimatePresence>
      {h.phase === 'finished' && <div className="absolute inset-0 grid place-items-center"><div className="title-grad text-6xl italic sm:text-8xl">{cfg.mode === 'endless' ? 'GAME OVER' : trial && h.remaining <= 0 ? 'TIME UP' : 'FINISH!'}</div></div>}
      <Controls />
    </div>
  );
}

function ProgressBar({ p, rivals }: { p: number; rivals: number[] }) {
  return (
    <div className="absolute right-[max(12px,env(safe-area-inset-right))] top-1/2 hidden h-40 w-2.5 -translate-y-1/2 rounded bg-black/50 sm:block" aria-label="Mini-map">
      <div className="absolute inset-x-0 top-0 h-1 bg-[repeating-linear-gradient(90deg,#fff_0_3px,#000_3px_6px)]" />
      {rivals.map((r, i) => <div key={i} className="absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white/70" style={{ bottom: `${r * 100}%` }} />)}
      <div className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-neon shadow-[0_0_10px_#ff3d9a]" style={{ bottom: `${p * 100}%` }} />
    </div>
  );
}

function Speedo({ speed, boost, boosting, compact }: { speed: number; boost: number; boosting: boolean; compact?: boolean }) {
  return (
    <div className={`panel flex items-end gap-3 !bg-black/45 px-3 py-1.5 ${compact ? '' : 'px-5 py-2'}`}>
      <div className="digital text-right"><span className={`${compact ? 'text-2xl' : 'text-5xl'} ${boosting ? 'text-cyan' : ''}`}>{String(speed).padStart(3, '0')}</span><span className="ml-1 text-[10px] text-white/60">KM/H</span></div>
      <div className={compact ? 'w-14' : 'w-40'}>
        <div className="mb-0.5 text-[8px] uppercase tracking-[0.3em] text-white/60">Boost</div>
        <div className="h-2.5 overflow-hidden rounded bg-white/15"><div className={`h-full rounded ${boosting ? 'bg-cyan' : boost > 0.15 ? 'bg-gradient-to-r from-sun to-neon' : 'bg-white/40'}`} style={{ width: `${boost * 100}%` }} /></div>
      </div>
    </div>
  );
}
