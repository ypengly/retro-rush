import type { ComponentType } from 'react';
import type { Screen } from '../stores/gameStore';
import { MainMenu } from '../components/menu/MainMenu';
import { QuickRace, Career, Endless, TimeTrial } from '../components/menu/PlayScreens';
import { Garage, Collection } from '../components/garage/Garage';
import { Settings, HowTo, Achievements } from '../components/menu/Settings';

/** Screens drawn over the live 3D backdrop. 'race' and 'results' are handled by App. */
export const ROUTES: Partial<Record<Screen, ComponentType>> = {
  menu: MainMenu, modes: QuickRace, career: Career, endless: Endless, timetrial: TimeTrial, garage: Garage,
  collection: Collection, achievements: Achievements, settings: Settings, howto: HowTo,
};
