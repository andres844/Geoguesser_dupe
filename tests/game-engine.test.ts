import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '@/lib/constants';
import {
  createGameState,
  getCurrentRound,
  moveToNextRound,
  setCurrentRoundGuess,
  submitCurrentRound
} from '@/lib/game-engine';
import { LocationSeed } from '@/lib/types';

const TEST_SEEDS: LocationSeed[] = [
  {
    id: 'alpha',
    title: 'Alpha',
    imagePath: '/rounds/placeholder.svg',
    lat: 10,
    lon: 20,
    country: 'A',
    region: 'world',
    difficulty: 'easy',
    heading: 0,
    pitch: 0,
    zoom: 1
  },
  {
    id: 'beta',
    title: 'Beta',
    imagePath: '/rounds/placeholder.svg',
    lat: -10,
    lon: -20,
    country: 'B',
    region: 'world',
    difficulty: 'medium',
    heading: 0,
    pitch: 0,
    zoom: 1
  },
  {
    id: 'gamma',
    title: 'Gamma',
    imagePath: '/rounds/placeholder.svg',
    lat: 40,
    lon: 70,
    country: 'C',
    region: 'world',
    difficulty: 'hard',
    heading: 0,
    pitch: 0,
    zoom: 1
  }
];

describe('game engine transitions', () => {
  it('creates deterministic round order from seed', () => {
    const settings = { ...DEFAULT_SETTINGS, rounds: 3 };
    const first = createGameState(settings, 'seed-1', TEST_SEEDS, new Date('2026-01-01T00:00:00.000Z'));
    const second = createGameState(settings, 'seed-1', TEST_SEEDS, new Date('2026-01-01T00:00:00.000Z'));

    expect(first.locationIds).toEqual(second.locationIds);
  });

  it('awards maximum points for perfect guess and advances rounds', () => {
    const settings = { ...DEFAULT_SETTINGS, rounds: 2, timerEnabled: false };
    const game = createGameState(settings, 'seed-2', TEST_SEEDS, new Date('2026-01-01T00:00:00.000Z'));

    const currentRound = getCurrentRound(game);
    const currentLocation = TEST_SEEDS.find((seed) => seed.id === currentRound.locationId);
    expect(currentLocation).toBeDefined();

    const guessed = setCurrentRoundGuess(
      game,
      currentLocation!.lat,
      currentLocation!.lon,
      new Date('2026-01-01T00:00:02.000Z')
    );
    const submitted = submitCurrentRound(guessed, TEST_SEEDS, new Date('2026-01-01T00:00:03.000Z'));

    expect(submitted.rounds[0].submitted).toBe(true);
    expect(submitted.rounds[0].roundScore).toBe(5000);

    const next = moveToNextRound(submitted, new Date('2026-01-01T00:00:04.000Z'));
    expect(next.currentRoundIndex).toBe(1);
    expect(next.status).toBe('in_progress');
  });

  it('completes game after final round', () => {
    const settings = { ...DEFAULT_SETTINGS, rounds: 1, timerEnabled: false };
    const game = createGameState(settings, 'seed-3', TEST_SEEDS, new Date('2026-01-01T00:00:00.000Z'));

    const submitted = submitCurrentRound(game, TEST_SEEDS, new Date('2026-01-01T00:00:02.000Z'));
    expect(submitted.rounds[0].roundScore).toBe(0);

    const completed = moveToNextRound(submitted, new Date('2026-01-01T00:00:03.000Z'));
    expect(completed.status).toBe('completed');
    expect(completed.completedAt).not.toBeNull();
  });
});
