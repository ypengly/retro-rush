import { useState } from 'react';
import { Lock, Medal as MedalIcon, Star } from 'lucide-react';
import { useGame } from '../../stores/gameStore';
import { usePlayer } from '../../stores/playerStore';
import { getBike } from '../../data/motorcycles';
import { ENVS, TRIALS, endlessConfig, trialConfig } from '../../data/tracks';
import { CHAMPIONSHIPS } from '../../data/championships';
import { championshipUnlocked, raceUnlocked } from '../../game/modes/CareerMode';
import { fmtDist, fmtTime, ordinal } from '../../utils/format';
import type { EnvId, Personality, RaceConfig } from '../../types';
import { Btn, Coin, Screen } from '../ui';

const ENV_IDS = Object.keys(ENVS) as EnvId[];
export function EnvPicker({ value, onChange }: { value: EnvId; onChange: (e: EnvId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {ENV_IDS.map((id) => {
        const e = ENVS[id];
        return (
          <button key={id} onClick={() => onChange(id)} className={`h-16 rounded-lg border-2 px-2 text-left text-xs uppercase tracking-wider transition ${value === id ? 'border-cyan shadow-[0_0_14px_#38f0ff88]' : 'border-white/20'}`}
            style={{ background: `linear-gradient(180deg, ${e.skyTop}, ${e.skyMid} 55%, ${e.skyLow})` }}><span className="rounded bg-black/55 px-1.5 py-0.5">{e.name}</span></button>
        );
      })}
    </div>
  );
}
const BikeTag = () => { const id = usePlayer((s) => s.selected); return <span className="text-xs uppercase tracking-widest text-white/70">Bike: <b className="text-sun">{getBike(id).name}</b></span>; };

const DIFF: Record<string, { ai: number; rivals: Personality[] }> = {
  Easy: { ai: 42, rivals: ['beginner', 'beginner', 'balanced'] },
  Normal: { ai: 51, rivals: ['balanced', 'balanced', 'aggressive', 'beginner'] },
  Hard: { ai: 60, rivals: ['aggressive', 'expert', 'expert', 'balanced', 'aggressive'] },
};
export function QuickRace() {
  const start = useGame((s) => s.startRace), go = useGame((s) => s.go);
  const [env, setEnv] = useState<EnvId>('countryside'), [diff, setDiff] = useState('Normal');
  const run = () => start({ mode: 'quick', env, title: 'Quick Race', lapLength: 1400, laps: 2, density: 1.2, aiSpeed: DIFF[diff].ai, rivals: DIFF[diff].rivals, rewardScale: 0.8 });
  return (
    <Screen title="Quick Race" right={<BikeTag />}>
      <p className="mb-3 text-sm text-white/75">Two laps against AI riders through live traffic. Pick the road and the field.</p>
      <EnvPicker value={env} onChange={setEnv} />
      <div className="my-4 flex gap-2">{Object.keys(DIFF).map((d) => <Btn key={d} variant={d === diff ? 'gold' : 'ghost'} onClick={() => setDiff(d)}>{d}</Btn>)}</div>
      <div className="flex gap-2"><Btn onClick={run}>Start race</Btn><Btn variant="ghost" onClick={() => go('garage')}>Change bike</Btn></div>
    </Screen>
  );
}

export function Career() {
  const start = useGame((s) => s.startRace);
  const cleared = usePlayer((s) => s.cleared), done = usePlayer((s) => s.championships);
  const [open, setOpen] = useState(() => Math.max(0, CHAMPIONSHIPS.findIndex((_, i) => championshipUnlocked(i, cleared) && !done.includes(CHAMPIONSHIPS[i].id))));
  const c = CHAMPIONSHIPS[open];
  return (
    <Screen title="Career" wide right={<BikeTag />}>
      <div className="grid gap-3 md:grid-cols-[260px_1fr]">
        <div className="flex gap-2 overflow-x-auto md:flex-col">
          {CHAMPIONSHIPS.map((ch, i) => {
            const ok = championshipUnlocked(i, cleared);
            return (
              <button key={ch.id} disabled={!ok} onClick={() => setOpen(i)} className={`panel flex min-w-44 items-center gap-2 px-3 py-2 text-left text-xs uppercase tracking-wider disabled:opacity-45 ${open === i ? '!border-neon' : ''}`}>
                {ok ? <Star size={14} className={done.includes(ch.id) ? 'fill-sun text-sun' : 'text-white/40'} /> : <Lock size={14} />}
                <span><span className="digital text-[10px] text-cyan">{i + 1}</span> {ch.name}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          <div className="panel p-3 text-xs uppercase tracking-wider text-white/75">{ENVS[c.env].name} · finish top 3 in every race · championship bonus <Coin n={c.bonus} /></div>
          {c.races.map((r, i) => {
            const ok = raceUnlocked(open, i, cleared), best = cleared[r.raceId!];
            return (
              <div key={r.raceId} className="panel flex items-center gap-3 p-3">
                <div className="digital w-8 text-xl text-neon">{i + 1}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base uppercase">{r.title}</div>
                  <div className="text-[11px] uppercase tracking-wider text-white/60">{r.laps} laps · {fmtDist(r.lapLength)} · {r.rivals.length + 1} riders{best ? <span className="text-sun"> · best {ordinal(best)}</span> : ''}</div>
                </div>
                <Btn disabled={!ok} onClick={() => start(r)}>{ok ? 'Race' : <Lock size={14} />}</Btn>
              </div>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}

export function Endless() {
  const start = useGame((s) => s.startRace), rec = usePlayer((s) => s.endless);
  const [env, setEnv] = useState<EnvId>('sunset');
  return (
    <Screen title="Endless Race" right={<BikeTag />}>
      <p className="mb-3 text-sm text-white/75">Ride as far as you can with three lives. Traffic thickens every kilometre. Near misses and coins feed your boost.</p>
      <div className="panel mb-3 flex gap-6 p-3 text-xs uppercase tracking-widest"><span>Best distance <b className="digital text-sun">{fmtDist(rec.distance)}</b></span><span>Most coins <b className="digital text-sun">{rec.coins}</b></span></div>
      <EnvPicker value={env} onChange={setEnv} />
      <div className="mt-4"><Btn onClick={() => start(endlessConfig(env))}>Start riding</Btn></div>
    </Screen>
  );
}

const MEDAL_COLOR = { gold: '#ffc23a', silver: '#d6dbe6', bronze: '#d98a4a' };
export function TimeTrial() {
  const start = useGame((s) => s.startRace), best = usePlayer((s) => s.bestTimes), medals = usePlayer((s) => s.medals);
  return (
    <Screen title="Time Trial" wide right={<BikeTag />}>
      <p className="mb-3 max-w-3xl text-sm text-white/75">Beat the clock. Every checkpoint adds time. Finish fast for gold, silver or bronze.</p>
      <div className="grid gap-2 md:grid-cols-2">
        {TRIALS.map((tr) => (
          <div key={tr.id} className="panel flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1">
              <div className="truncate text-base uppercase">{tr.name}</div>
              <div className="text-[11px] uppercase tracking-wider text-white/60">{ENVS[tr.env].name} · {fmtDist(tr.length)}</div>
              <div className="digital mt-1 flex gap-3 text-[11px]">
                {(['gold', 'silver', 'bronze'] as const).map((m) => <span key={m} style={{ color: MEDAL_COLOR[m], opacity: medals[tr.id] === m ? 1 : 0.55 }}>{m[0].toUpperCase()} {fmtTime(tr.medals[m])}</span>)}
              </div>
              <div className="digital text-[11px] text-cyan">BEST {best[tr.id] ? fmtTime(best[tr.id]) : '--:--.--'}</div>
            </div>
            {medals[tr.id] && <MedalIcon size={26} color={MEDAL_COLOR[medals[tr.id]]} />}
            <Btn onClick={() => start(trialConfig(tr) as RaceConfig)}>Go</Btn>
          </div>
        ))}
      </div>
    </Screen>
  );
}
