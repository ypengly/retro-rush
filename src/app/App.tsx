import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { GameCanvas } from '../game/GameCanvas';
import { audio } from '../game/systems/AudioSystem';
import { useGame } from '../stores/gameStore';
import { useSettings } from '../stores/settingsStore';
import { Hud } from '../components/hud/Hud';
import { PauseMenu, Results } from '../components/hud/Overlays';
import { useInput } from '../hooks/useInput';
import { ROUTES } from './routes';

export default function App() {
  const screen = useGame((s) => s.screen), paused = useGame((s) => s.paused);
  const { master, music, sfx } = useSettings();
  useInput();
  useEffect(() => audio.setVolumes(master, music, sfx), [master, music, sfx]);
  useEffect(() => { audio.music(screen === 'race' && !paused ? 'race' : screen === 'results' ? null : 'menu'); }, [screen, paused]);
  const Route = ROUTES[screen];
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink scan">
      {screen !== 'garage' && <GameCanvas />}
      <AnimatePresence mode="wait">{Route && <Route key={screen} />}</AnimatePresence>
      {screen === 'race' && <><Hud /><PauseMenu /></>}
      {screen === 'results' && <Results />}
    </div>
  );
}
