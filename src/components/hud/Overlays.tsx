import { motion } from 'framer-motion';
import { Trophy, Medal } from 'lucide-react';
import { useGame } from '../../stores/gameStore';
import { usePlayer } from '../../stores/playerStore';
import { nextRace } from '../../game/modes/CareerMode';
import { TRIALS, trialConfig } from '../../data/tracks';
import { fmtDist, fmtTime, ordinal } from '../../utils/format';
import { t } from '../../utils/i18n';
import { ACHIEVEMENTS } from '../../data/achievements';
import { Btn, Coin } from '../ui';
import { SettingsPanel } from '../menu/Settings';

export function PauseMenu() {
  const g = useGame();
  if (!g.paused) return null;
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-black/65 p-4">
      <div className={`panel max-h-full overflow-y-auto p-5 ${g.pauseSettings ? 'w-full max-w-4xl' : 'w-72'}`}>
        <h2 className="title-grad mb-4 text-center text-3xl uppercase">{t('paused')}</h2>
        {g.pauseSettings ? <><SettingsPanel /><div className="mt-3"><Btn onClick={() => g.setPauseSettings(false)}>{t('back')}</Btn></div></> : (
          <div className="flex flex-col gap-2">
            <Btn onClick={() => g.pause(false)}>{t('resume')}</Btn>
            <Btn variant="ghost" onClick={g.restart}>{t('restart')}</Btn>
            <Btn variant="ghost" onClick={() => g.setPauseSettings(true)}>{t('settings')}</Btn>
            <Btn variant="ghost" onClick={g.quit}>{t('main')}</Btn>
          </div>)}
      </div>
    </div>
  );
}

export function Results() {
  const g = useGame(), r = g.result, o = g.outcome, coins = usePlayer((s) => s.coins), cleared = usePlayer((s) => s.cleared);
  if (!r || !o || !g.config) return null;
  const endless = r.mode === 'endless', trial = r.mode === 'timetrial', race = r.racers > 1;
  const nxt = r.raceId && r.finished ? nextRace(r.raceId, cleared) : trial && r.finished ? (() => { const i = TRIALS.findIndex((x) => x.id === r.trackId); return i >= 0 && i + 1 < TRIALS.length ? trialConfig(TRIALS[i + 1]) : null; })() : null;
  const headline = endless ? 'Run over' : !r.finished ? 'Time up' : race ? (r.position === 1 ? 'Victory!' : r.position <= 3 ? 'Podium!' : 'Race complete') : trial ? 'Finished!' : 'Finished!';
  const rows: [string, string][] = [
    ...(race ? [['Final position', `${ordinal(r.position)} of ${r.racers}`] as [string, string]] : []),
    ['Time', fmtTime(r.time)], ['Distance', fmtDist(r.distance)], ['Coins collected', String(r.coins)], ['Top speed', `${Math.round(r.topSpeed)} km/h`],
    ['Near misses', String(r.nearMisses)], ['Crashes', String(r.crashes)],
    [endless ? 'Best distance' : 'Personal best', o.best == null ? '—' : endless ? fmtDist(o.best) : fmtTime(o.best)],
  ];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10 overflow-y-auto bg-ink/85 p-3 hud-safe">
      <div className="mx-auto flex min-h-full max-w-4xl flex-col justify-center gap-3">
        <div className="text-center">
          <h2 className="title-grad text-4xl italic sm:text-6xl">{headline}</h2>
          <div className="text-xs uppercase tracking-[0.3em] text-white/65">{r.title}</div>
          {o.newBest && <div className="digital mt-1 text-sm text-sun">★ NEW PERSONAL BEST ★</div>}
          {r.medal && <div className="mt-1 flex items-center justify-center gap-2 uppercase text-sun"><Medal /> {r.medal} medal</div>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="panel p-3"><table className="w-full text-xs uppercase tracking-wider"><tbody>{rows.map(([k, v]) => <tr key={k} className="border-b border-white/10"><td className="py-1.5 text-white/70">{k}</td><td className="digital text-right">{v}</td></tr>)}</tbody></table></div>
          <div className="panel flex flex-col p-3">
            <h3 className="mb-1 text-xs uppercase tracking-widest text-cyan">Rewards</h3>
            <table className="w-full text-xs uppercase tracking-wider"><tbody>{o.lines.map((l) => <tr key={l.label} className="border-b border-white/10"><td className="py-1.5 text-white/70">{t(l.label)}</td><td className="digital text-right text-sun">+{l.coins}</td></tr>)}</tbody></table>
            <div className="mt-auto flex items-center justify-between pt-2"><span className="text-xs uppercase tracking-widest">Total <b className="digital text-lg text-sun">+{o.total}</b></span><Coin n={coins} /></div>
          </div>
        </div>
        {(o.unlocks.length > 0 || o.achievements.length > 0) && (
          <div className="panel space-y-1 p-3 text-xs uppercase tracking-wider">
            {o.unlocks.map((u) => <div key={u} className="text-cyan">🔓 {u}</div>)}
            {o.achievements.map((a) => <div key={a} className="flex items-center gap-2 text-sun"><Trophy size={14} />Achievement unlocked: {ACHIEVEMENTS.find((x) => x.id === a)?.name ?? a}</div>)}
          </div>)}
        <div className="flex flex-wrap justify-center gap-2">
          <Btn onClick={g.restart}>{t('again')}</Btn>
          {nxt && <Btn variant="gold" onClick={() => g.startRace(nxt)}>{t('next')}</Btn>}
          <Btn variant="ghost" onClick={() => g.go('garage')}>{t('garage')}</Btn>
          <Btn variant="ghost" onClick={g.quit}>{t('main')}</Btn>
        </div>
      </div>
    </motion.div>
  );
}
