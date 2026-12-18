import { useEffect } from 'react';
import { controller } from '../game/motorcycle/MotorcycleController';
import { useGame } from '../stores/gameStore';
import { useSettings } from '../stores/settingsStore';
import { audio } from '../game/systems/AudioSystem';

/** Window-level keyboard handling shared by every screen. */
export function useInput() {
  useEffect(() => {
    const game = () => useGame.getState();
    const down = (e: KeyboardEvent) => {
      audio.unlock();
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text') return;
      const k = useSettings.getState().keys, g = game();
      const is = (a: keyof typeof k) => k[a].includes(e.code);
      if (g.screen === 'race') {
        if (is('pause') && !e.repeat) { g.pause(!g.paused); e.preventDefault(); return; }
        if (is('restart') && !e.repeat) { g.restart(); e.preventDefault(); return; }
        if (!g.paused) { controller.keyDown(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); }
      } else if (e.code === 'Escape' && g.screen !== 'menu' && g.screen !== 'results') g.go(g.screen === 'achievements' ? 'collection' : 'menu');
    };
    const up = (e: KeyboardEvent) => controller.keyUp(e.code);
    const blur = () => { controller.clear(); const g = game(); if (g.screen === 'race' && !g.paused) g.pause(true); };
    const unlock = () => audio.unlock();
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur);
    window.addEventListener('pointerdown', unlock);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); window.removeEventListener('pointerdown', unlock); };
  }, []);
}
