import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { controller } from '../../game/motorcycle/MotorcycleController';
import { useSettings, type Action } from '../../stores/settingsStore';

/** Touch UI is shown on coarse-pointer devices, or as soon as a touch is seen. */
export function useTouchUI() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window));
  useEffect(() => { const h = () => setOn(true); window.addEventListener('touchstart', h, { once: true, passive: true }); return () => window.removeEventListener('touchstart', h); }, []);
  return on;
}

function Hold({ action, children, className }: { action: Action; children: ReactNode; className: string }) {
  const [down, setDown] = useState(0);
  const end = (e: React.PointerEvent) => { controller.release(action, e.pointerId); setDown((n) => Math.max(0, n - 1)); };
  return (
    <button aria-label={action} className={`${className} pointer-events-auto touch-none select-none rounded-2xl border-2 text-white backdrop-blur-sm transition-transform ${down ? 'scale-95 border-white bg-neon/70' : 'border-white/40 bg-black/35'}`}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); controller.press(action, e.pointerId); setDown((n) => n + 1); navigator.vibrate?.(8); }}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={(e) => { if (down) end(e); }} onContextMenu={(e) => e.preventDefault()}>
      {children}
    </button>
  );
}

export function Controls() {
  const touch = useTouchUI(), swap = useSettings((s) => s.swapTouch), auto = useSettings((s) => s.autoThrottle);
  if (!touch) return null;
  const steer = (
    <div className="flex gap-3">
      <Hold action="left" className="h-[22vh] min-h-16 w-[13vw] min-w-16 max-w-28 grid place-items-center"><ChevronLeft size={44} /></Hold>
      <Hold action="right" className="h-[22vh] min-h-16 w-[13vw] min-w-16 max-w-28 grid place-items-center"><ChevronRight size={44} /></Hold>
    </div>
  );
  const speed = (
    <div className="flex items-end gap-3">
      <Hold action="boost" className="mb-[8vh] grid h-[18vh] min-h-14 w-[11vw] min-w-16 max-w-28 place-items-center !border-cyan/70 text-cyan"><div className="flex flex-col items-center text-[10px] font-bold tracking-wider"><Zap size={22} />BOOST</div></Hold>
      <div className="flex flex-col gap-2">
        {!auto && <Hold action="accelerate" className="grid h-[22vh] min-h-14 w-[15vw] min-w-20 max-w-32 place-items-center text-sm font-bold tracking-widest !border-green-400/70">GAS</Hold>}
        <Hold action="brake" className={`grid ${auto ? 'h-[28vh]' : 'h-[16vh]'} min-h-12 w-[15vw] min-w-20 max-w-32 place-items-center text-sm font-bold tracking-widest !border-red-400/70`}>BRAKE</Hold>
      </div>
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between hud-safe pb-2" style={{ touchAction: 'none' }}>
      {swap ? speed : steer}{swap ? steer : speed}
    </div>
  );
}
