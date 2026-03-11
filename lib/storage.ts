import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/lib/constants';
import { CompletedGameSummary, GameSettings, GameState, LocationSeed } from '@/lib/types';

function parseJson<T>(value: string | null, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadCurrentGame(): GameState | null {
  if (!canUseStorage()) {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEYS.currentGame);
  return parseJson<GameState | null>(raw, null);
}

export function saveCurrentGame(game: GameState): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.currentGame, JSON.stringify(game));
}

export function clearCurrentGame(): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEYS.currentGame);
}

export function loadHistory(): CompletedGameSummary[] {
  if (!canUseStorage()) {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEYS.history);
  return parseJson<CompletedGameSummary[]>(raw, []);
}

export function saveHistory(items: CompletedGameSummary[]): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(items));
}

export function loadSettings(): GameSettings {
  if (!canUseStorage()) {
    return DEFAULT_SETTINGS;
  }

  const raw = window.localStorage.getItem(STORAGE_KEYS.settings);
  const parsed = parseJson<Partial<GameSettings> | null>(raw, null);
  if (!parsed) {
    return DEFAULT_SETTINGS;
  }

  return {
    ...DEFAULT_SETTINGS,
    ...parsed
  };
}

export function saveSettings(settings: GameSettings): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function clearAllLocalProgress(): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEYS.currentGame);
  window.localStorage.removeItem(STORAGE_KEYS.history);
}

export function loadImportedLocations(): LocationSeed[] {
  if (!canUseStorage()) {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEYS.importedLocations);
  return parseJson<LocationSeed[]>(raw, []);
}

export function saveImportedLocations(items: LocationSeed[]): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.importedLocations, JSON.stringify(items));
}
