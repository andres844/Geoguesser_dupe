import { GameSettings } from '@/lib/types';

export const STORAGE_KEYS = {
  currentGame: 'worldguess/current-game',
  history: 'worldguess/history',
  settings: 'worldguess/settings',
  importedLocations: 'worldguess/imported-locations'
} as const;

export const MAX_ROUND_SCORE = 5000;
export const MAX_HISTORY_ITEMS = 25;

export const DEFAULT_SETTINGS: GameSettings = {
  rounds: 5,
  timerEnabled: false,
  timerLengthSec: 90,
  movingAllowed: true,
  regionMode: 'world',
  provider: 'localMock',
  seedMode: 'random',
  customSeed: '',
  countryStreakMode: false
};
