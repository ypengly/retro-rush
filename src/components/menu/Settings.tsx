import { useEffect, useState } from 'react';
import { Maximize, RotateCcw } from 'lucide-react';
import { DEFAULT_KEYS, useSettings, type Action } from '../../stores/settingsStore';
import { usePlayer } from '../../stores/playerStore';
import { ACHIEVEMENTS } from '../../data/achievements';
import { t } from '../../utils/i18n';
import { Btn, Screen, Slider } from '../ui';
import { Trophy, Check } from 'lucide-react';

const keyName = (c: string) => c.replace('Key', '').replace('Arrow', '↔ ').replace('Left', 'Left').replace('ShiftLeft', 'Shift').replace('Escape', 'Esc');

export function SettingsPanel() {
  const s = useSettings(), name = usePlayer((p) => p.name), setName = usePlayer((p) => p.setName), reset = usePlayer((p) => p.reset);
  const [binding, setBinding] = useState<Action | null>(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!binding) return;
    const h = (e: KeyboardEvent) => { e.preventDefault(); e.stopPropagation(); if (e.code !== 'Escape') s.bind(binding, e.code); setBinding(null); };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [binding]); // eslint-disable-line react-hooks/exhaustive-deps
  const fs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()).catch(() => {});
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="panel space-y-3 p-3">
        <h3 className="text-sm uppercase tracking-widest text-cyan">Audio</h3>
        <Slider label="Master volume" value={s.master} onChange={(v) => s.update({ master: v })} />
        <Slider label="Music volume" value={s.music} onChange={(v) => s.update({ music: v })} />
        <Slider label="Sound effects" value={s.sfx} onChange={(v) => s.update({ sfx: v })} />
        <h3 className="pt-1 text-sm uppercase tracking-widest text-cyan">Video</h3>
        <div>
          <div className="mb-1 text-xs uppercase tracking-widest text-white/80">Graphics quality</div>
          <div className="flex gap-2">{(['low', 'medium', 'high'] as const).map((q) => <Btn key={q} variant={s.quality === q ? 'gold' : 'ghost'} onClick={() => s.update({ quality: q })}>{q}</Btn>)}</div>
        </div>
        <Btn variant="ghost" onClick={fs} className="flex items-center gap-2"><Maximize size={14} />Toggle fullscreen</Btn>
      </div>
      <div className="panel space-y-3 p-3">
        <h3 className="text-sm uppercase tracking-widest text-cyan">Controls</h3>
        <Slider label="Camera sensitivity" value={s.cameraSens} min={0.3} max={1.8} onChange={(v) => s.update({ cameraSens: v })} fmt={(v) => v.toFixed(2) + 'x'} />
        <Slider label="Steering sensitivity" value={s.steerSens} min={0.5} max={1.6} onChange={(v) => s.update({ steerSens: v })} fmt={(v) => v.toFixed(2) + 'x'} />
        <label className="flex items-center gap-2 text-xs uppercase tracking-widest"><input type="checkbox" checked={s.autoThrottle} onChange={(e) => s.update({ autoThrottle: e.target.checked })} /> Auto-accelerate (touch friendly)</label>
        <label className="flex items-center gap-2 text-xs uppercase tracking-widest"><input type="checkbox" checked={s.swapTouch} onChange={(e) => s.update({ swapTouch: e.target.checked })} /> Swap touch controls (steer on right)</label>
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(DEFAULT_KEYS) as Action[]).map((a) => (
            <button key={a} onClick={() => setBinding(a)} className={`flex justify-between rounded border px-2 py-1.5 text-[11px] uppercase tracking-wider ${binding === a ? 'border-neon bg-neon/30' : 'border-white/20 bg-black/30'}`}>
              <span>{t('act.' + a)}</span><span className="digital text-sun">{binding === a ? 'press key…' : s.keys[a].map(keyName).join(' / ')}</span>
            </button>
          ))}
        </div>
        <Btn variant="ghost" onClick={s.resetKeys} className="flex items-center gap-2"><RotateCcw size={14} />Reset keys</Btn>
      </div>
      <div className="panel space-y-2 p-3 md:col-span-2">
        <h3 className="text-sm uppercase tracking-widest text-cyan">Profile</h3>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} className="w-full max-w-xs rounded border border-white/25 bg-black/40 px-3 py-2 text-sm" aria-label="Player name" />
        {confirm ? <div className="flex items-center gap-2 text-xs">Erase ALL progress? <Btn onClick={() => { reset(); setConfirm(false); }}>Yes, erase</Btn><Btn variant="ghost" onClick={() => setConfirm(false)}>Cancel</Btn></div> : <Btn variant="ghost" onClick={() => setConfirm(true)}>Reset progress</Btn>}
      </div>
    </div>
  );
}
export const Settings = () => <Screen title={t('settings')} wide><SettingsPanel /></Screen>;

export function HowTo() {
  return (
    <Screen title={t('howto')} wide>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="panel p-3 text-sm leading-relaxed text-white/85">
          <h3 className="mb-1 text-cyan uppercase tracking-widest">Goal</h3>
          Race along the highway, dodge traffic, grab coins and beat your rivals to the finish. In Endless you have three lives; in Time Trial every checkpoint adds seconds.
          <h3 className="mb-1 mt-3 text-cyan uppercase tracking-widest">Tips</h3>
          <ul className="list-disc space-y-1 pl-5"><li>Pass close to traffic (a near miss) to refill boost.</li><li>Leaving the tarmac slows you hard. Stay on the road.</li><li>Brake before sharp bends: the road pushes you wide at speed.</li><li>Heavy, stable bikes shrug off crashes. Nimble bikes dodge them.</li><li>Finish top 3 in a career race to unlock the next.</li></ul>
        </div>
        <div className="panel p-3 text-sm">
          <h3 className="mb-2 text-cyan uppercase tracking-widest">Keyboard</h3>
          <table className="w-full text-xs uppercase tracking-wider"><tbody>
            {[['W / ↑', 'Accelerate'], ['S / ↓', 'Brake'], ['A / ←', 'Steer left'], ['D / →', 'Steer right'], ['Shift', 'Boost'], ['Esc', 'Pause'], ['R', 'Restart']].map(([k, a]) => <tr key={k} className="border-b border-white/10"><td className="digital py-1.5 text-sun">{k}</td><td>{a}</td></tr>)}
          </tbody></table>
          <h3 className="mb-1 mt-3 text-cyan uppercase tracking-widest">Touch</h3>
          <p className="text-xs text-white/80">Hold the big buttons: left / right to steer, GAS and BRAKE on the other side, BOOST above. Landscape is best. Gamepads work too: stick or D-pad steers, RT / A gas, LT / B brake, X or RB boost, Start pauses.</p>
        </div>
      </div>
    </Screen>
  );
}

export function Achievements() {
  const got = usePlayer((p) => p.achievements);
  return (
    <Screen title={t('achievements')} back="collection">
      <div className="space-y-2">{ACHIEVEMENTS.map((a) => { const ok = got.includes(a.id); return (
        <div key={a.id} className={`panel flex items-center gap-3 p-3 ${ok ? '' : 'opacity-55'}`}>{ok ? <Check className="text-sun" /> : <Trophy className="text-white/40" />}<div><div className="uppercase">{a.name}</div><div className="text-xs text-white/65">{a.desc}</div></div></div>); })}</div>
    </Screen>
  );
}
