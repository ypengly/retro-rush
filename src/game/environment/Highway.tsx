import type { EnvId, Quality } from '../../types';
import { ENVS } from '../../data/tracks';
import { Road } from './Road';
import { Terrain } from './Terrain';
import { Sky } from './Sky';

export function Highway({ env, quality }: { env: EnvId; quality: Quality }) {
  const theme = ENVS[env];
  return (
    <>
      <fog attach="fog" args={[theme.skyLow, quality === 'low' ? 80 : 140, quality === 'low' ? 230 : 440]} />
      <hemisphereLight args={[theme.light, theme.ground, theme.ambient]} />
      <directionalLight position={[-6, 12, 8]} intensity={1.5} color={theme.light} />
      <Sky theme={theme} />
      <Road theme={theme} />
      <Terrain theme={theme} env={env} quality={quality} />
    </>
  );
}
