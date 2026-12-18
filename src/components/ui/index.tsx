import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { audio } from '../../game/systems/AudioSystem';
import { useGame } from '../../stores/gameStore';
import { t } from '../../utils/i18n';

export function Btn({ children, onClick, variant = 'primary', disabled, className = '', title }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'gold'; disabled?: boolean; className?: string; title?: string }) {
  const style = variant === 'primary' ? 'bg-gradient-to-b from-neon to-[#b3126a] border-[#ff8cc6]' : variant === 'gold' ? 'bg-gradient-to-b from-sun to-[#d98a00] text-[#2b1600] border-[#fff0b0]' : 'bg-white/10 border-white/25';
  return (
    <button title={title} disabled={disabled} onClick={() => { audio.play('click'); onClick?.(); }}
      className={`btn-press rounded-lg border px-5 py-2.5 text-sm tracking-widest uppercase shadow-[0_4px_0_rgba(0,0,0,.45)] transition-all enabled:hover:brightness-125 disabled:opacity-40 disabled:cursor-not-allowed ${style} ${className}`}>
      {children}
    </button>
  );
}

export function Screen({ title, children, back = 'menu', wide, right }: { title: string; children: ReactNode; back?: Parameters<ReturnType<typeof useGame.getState>['go']>[0]; wide?: boolean; right?: ReactNode }) {
  const go = useGame((s) => s.go);
  return (
    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.25 }}
      className="absolute inset-0 flex flex-col bg-gradient-to-r from-ink/90 via-ink/70 to-ink/20 hud-safe">
      <header className="flex items-center gap-3 py-2 sm:py-4">
        <Btn variant="ghost" onClick={() => go(back)} className="flex items-center gap-2 !px-3"><ArrowLeft size={16} /><span className="hidden sm:inline">{t('back')}</span></Btn>
        <h2 className="title-grad text-2xl sm:text-4xl tracking-wider uppercase">{title}</h2>
        <div className="ml-auto">{right}</div>
      </header>
      <div className={`min-h-0 flex-1 overflow-y-auto pb-4 ${wide ? '' : 'max-w-3xl'}`}>{children}</div>
    </motion.div>
  );
}

export function Slider({ label, value, onChange, min = 0, max = 1, step = 0.05, fmt }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; fmt?: (v: number) => string }) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-xs uppercase tracking-widest text-white/80"><span>{label}</span><span className="digital text-cyan">{fmt ? fmt(value) : `${Math.round(value * 100)}%`}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

export function StatBar({ label, v, text }: { label: string; v: number; text: string }) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider">
      <span className="w-24 shrink-0 text-white/70">{t(label)}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded bg-white/10"><div className="h-full rounded bg-gradient-to-r from-cyan to-neon" style={{ width: `${Math.max(4, Math.min(100, v * 100))}%` }} /></div>
      <span className="digital w-16 text-right text-[10px] text-white/90">{text}</span>
    </div>
  );
}

export const Coin = ({ n }: { n: number }) => (
  <span className="digital inline-flex items-center gap-1.5 rounded-full border border-sun/60 bg-black/40 px-3 py-1 text-sun"><span className="inline-block h-3.5 w-3.5 rounded-full bg-sun shadow-[0_0_8px_#ffc23a]" />{n.toLocaleString()}</span>
);
