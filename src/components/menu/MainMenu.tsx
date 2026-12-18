import { motion } from 'framer-motion';
import { useState } from 'react';
import { useGame, type Screen } from '../../stores/gameStore';
import { usePlayer } from '../../stores/playerStore';
import { Coin } from '../ui';
import { audio } from '../../game/systems/AudioSystem';
import { t } from '../../utils/i18n';

const ITEMS: [string, Screen][] = [['play', 'modes'], ['career', 'career'], ['endless', 'endless'], ['timetrial', 'timetrial'], ['garage', 'garage'], ['collection', 'collection'], ['settings', 'settings'], ['howto', 'howto']];

export function MainMenu() {
  const go = useGame((s) => s.go);
  const coins = usePlayer((s) => s.coins), name = usePlayer((s) => s.name);
  const [hot, setHot] = useState(0);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -40 }} className="absolute inset-0 flex flex-col justify-between bg-gradient-to-r from-ink/85 via-ink/35 to-transparent hud-safe"
      onKeyDown={(e) => { if (e.key === 'ArrowDown') setHot((h) => (h + 1) % ITEMS.length); if (e.key === 'ArrowUp') setHot((h) => (h + ITEMS.length - 1) % ITEMS.length); if (e.key === 'Enter') go(ITEMS[hot][1]); }} tabIndex={0} autoFocus>
      <div className="flex items-start justify-between pt-1">
        <div>
          <motion.h1 initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="title-grad pr-5 pb-1 text-5xl italic leading-none tracking-wide sm:text-7xl">RETRO RUSH</motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="digital mt-1 text-xs tracking-[0.5em] text-cyan sm:text-base">HIGHWAY LEGENDS</motion.div>
        </div>
        <div className="flex flex-col items-end gap-1 text-xs"><span className="text-white/70">{name}</span><Coin n={coins} /></div>
      </div>
      <nav className="grid max-h-[68%] grid-cols-2 content-start gap-x-3 gap-y-1.5 overflow-y-auto pb-2 sm:flex sm:max-h-none sm:w-80 sm:flex-col sm:gap-1.5">
        {ITEMS.map(([k, s], i) => (
          <motion.button key={k} initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05 }}
            onMouseEnter={() => { setHot(i); audio.play('click', 0.3); }} onClick={() => { audio.play('click'); go(s); }}
            className={`group relative flex items-center gap-3 rounded-md border px-4 py-2 text-left text-sm uppercase tracking-[0.2em] sm:py-2.5 sm:text-lg ${hot === i ? 'translate-x-2 border-neon bg-neon/25 text-white shadow-[0_0_18px_rgba(255,61,154,.5)]' : 'border-white/15 bg-black/35 text-white/80'} transition-all`}>
            <span className={`digital text-xs ${hot === i ? 'text-sun' : 'text-white/40'}`}>{String(i + 1).padStart(2, '0')}</span>{t(k)}
          </motion.button>
        ))}
      </nav>
      <div className="hidden text-[10px] uppercase tracking-widest text-white/40 sm:block">Arrow keys + Enter to navigate · WASD ride · Shift boost</div>
    </motion.div>
  );
}
