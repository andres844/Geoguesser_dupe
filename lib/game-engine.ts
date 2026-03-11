import { LOCATION_SEEDS } from '@/data/locationSeeds';
import { MAX_HISTORY_ITEMS } from '@/lib/constants';
import { filterLocationsByRegion, getLocationByIdMap } from '@/lib/locations';
import { scoreFromDistance, haversineDistance } from '@/lib/scoring';
import { shuffleWithSeed } from '@/lib/seeded-random';
import {
  CompletedGameSummary,
  GameSettings,
  GameState,
  LocationSeed,
  RoundState
} from '@/lib/types';

const clampRounds = (value: number) => Math.max(1, Math.min(10, Math.floor(value)));

function createRoundState(locationId: string, roundNumber: number, startedAt: string | null): RoundState {
  return {
    id: `${locationId}-${roundNumber}`,
    locationId,
    roundNumber,
    guess: null,
    submitted: false,
    revealed: false,
    distanceMeters: null,
    roundScore: 0,
    startedAt,
    endedAt: null
  };
}

function buildCandidatePool(
  allSeeds: LocationSeed[],
  settings: GameSettings
): LocationSeed[] {
  const filtered = filterLocationsByRegion(allSeeds, settings.regionMode);
  if (filtered.length >= settings.rounds) {
    return filtered;
  }

  return allSeeds;
}

export function createGameState(
  settings: GameSettings,
  seed: string,
  allSeeds: LocationSeed[] = LOCATION_SEEDS,
  now: Date = new Date()
): GameState {
  const rounds = clampRounds(settings.rounds);
  const startedAtIso = now.toISOString();

  const pool = buildCandidatePool(allSeeds, settings);
  const shuffled = shuffleWithSeed(pool, seed);
  const selected = shuffled.slice(0, rounds);

  const roundStates = selected.map((seedEntry, index) =>
    createRoundState(seedEntry.id, index + 1, index === 0 ? startedAtIso : null)
  );

  return {
    gameId: `game-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    seed,
    status: 'in_progress',
    settings: {
      ...settings,
      rounds
    },
    locationIds: selected.map((seedEntry) => seedEntry.id),
    currentRoundIndex: 0,
    totalScore: 0,
    rounds: roundStates,
    startedAt: startedAtIso,
    completedAt: null,
    updatedAt: startedAtIso
  };
}

export function getCurrentRound(game: GameState): RoundState {
  return game.rounds[game.currentRoundIndex];
}

export function setCurrentRoundGuess(
  game: GameState,
  lat: number,
  lon: number,
  now: Date = new Date()
): GameState {
  if (game.status !== 'in_progress') {
    return game;
  }

  const activeRound = getCurrentRound(game);
  if (activeRound.submitted) {
    return game;
  }

  const nextRounds = game.rounds.map((round, index) => {
    if (index !== game.currentRoundIndex) {
      return round;
    }

    return {
      ...round,
      guess: {
        lat,
        lon,
        placedAt: now.toISOString()
      }
    };
  });

  return {
    ...game,
    rounds: nextRounds,
    updatedAt: now.toISOString()
  };
}

function computeRoundDistance(round: RoundState, location: LocationSeed): number | null {
  if (!round.guess) {
    return null;
  }

  return haversineDistance(round.guess.lat, round.guess.lon, location.lat, location.lon);
}

export function submitCurrentRound(
  game: GameState,
  allSeeds: LocationSeed[] = LOCATION_SEEDS,
  now: Date = new Date()
): GameState {
  if (game.status !== 'in_progress') {
    return game;
  }

  const current = getCurrentRound(game);
  if (current.submitted) {
    return game;
  }

  const locationMap = getLocationByIdMap(allSeeds);
  const location = locationMap.get(current.locationId);

  if (!location) {
    return game;
  }

  const distanceMeters = computeRoundDistance(current, location);
  const roundScore = distanceMeters === null ? 0 : scoreFromDistance(distanceMeters);

  const nextRounds = game.rounds.map((round, index) => {
    if (index !== game.currentRoundIndex) {
      return round;
    }

    return {
      ...round,
      submitted: true,
      revealed: true,
      distanceMeters,
      roundScore,
      endedAt: now.toISOString()
    };
  });

  const totalScore = nextRounds.reduce((acc, round) => acc + round.roundScore, 0);

  return {
    ...game,
    rounds: nextRounds,
    totalScore,
    updatedAt: now.toISOString()
  };
}

export function moveToNextRound(game: GameState, now: Date = new Date()): GameState {
  if (game.status !== 'in_progress') {
    return game;
  }

  const current = getCurrentRound(game);
  if (!current.submitted) {
    return game;
  }

  const isFinalRound = game.currentRoundIndex >= game.rounds.length - 1;
  if (isFinalRound) {
    return {
      ...game,
      status: 'completed',
      completedAt: now.toISOString(),
      updatedAt: now.toISOString()
    };
  }

  const nextRoundIndex = game.currentRoundIndex + 1;
  const nextRounds = game.rounds.map((round, index) => {
    if (index !== nextRoundIndex || round.startedAt) {
      return round;
    }

    return {
      ...round,
      startedAt: now.toISOString()
    };
  });

  return {
    ...game,
    currentRoundIndex: nextRoundIndex,
    rounds: nextRounds,
    updatedAt: now.toISOString()
  };
}

export function getRemainingSeconds(game: GameState, now: Date = new Date()): number | null {
  if (!game.settings.timerEnabled || game.status !== 'in_progress') {
    return null;
  }

  const current = getCurrentRound(game);
  if (current.submitted || !current.startedAt) {
    return game.settings.timerLengthSec;
  }

  const elapsedMs = now.getTime() - new Date(current.startedAt).getTime();
  const elapsedSec = Math.max(0, Math.floor(elapsedMs / 1000));
  return Math.max(0, game.settings.timerLengthSec - elapsedSec);
}

export function summarizeGame(
  game: GameState,
  allSeeds: LocationSeed[] = LOCATION_SEEDS,
  createdAtOverride?: string
): CompletedGameSummary {
  const locationMap = getLocationByIdMap(allSeeds);

  const summaries = game.rounds.map((round) => {
    const location = locationMap.get(round.locationId);
    return {
      roundNumber: round.roundNumber,
      locationTitle: location?.title ?? 'Unknown',
      locationCountry: location?.country ?? 'Unknown',
      score: round.roundScore,
      distanceMeters: round.distanceMeters
    };
  });

  return {
    gameId: game.gameId,
    seed: game.seed,
    createdAt: createdAtOverride ?? game.startedAt,
    completedAt: game.completedAt ?? new Date().toISOString(),
    rounds: game.rounds.length,
    totalScore: game.totalScore,
    timerEnabled: game.settings.timerEnabled,
    favorite: false,
    summaries
  };
}

export function upsertHistory(
  existing: CompletedGameSummary[],
  summary: CompletedGameSummary
): CompletedGameSummary[] {
  const deduped = existing.filter((item) => item.gameId !== summary.gameId);
  const next = [summary, ...deduped];
  return next.slice(0, MAX_HISTORY_ITEMS);
}
