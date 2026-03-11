'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GameHeader } from '@/components/GameHeader';
import { GuessButton } from '@/components/GuessButton';
import { GuessMap } from '@/components/GuessMap';
import { RoundResultCard } from '@/components/RoundResultCard';
import { StreetViewPanel } from '@/components/StreetViewPanel';
import { getClientSeedPool } from '@/lib/client-seeds';
import {
  getCurrentRound,
  getRemainingSeconds,
  moveToNextRound,
  setCurrentRoundGuess,
  submitCurrentRound,
  summarizeGame,
  upsertHistory
} from '@/lib/game-engine';
import { getLocationByIdMap } from '@/lib/locations';
import { getProvider } from '@/lib/providers';
import {
  loadCurrentGame,
  loadHistory,
  saveCurrentGame,
  saveHistory
} from '@/lib/storage';
import { GameState, LocationSeed, ProviderMedia, ProviderMetadata } from '@/lib/types';

export default function PlayPage() {
  const router = useRouter();

  const [isReady, setIsReady] = useState(false);
  const [game, setGame] = useState<GameState | null>(null);
  const [seedPool, setSeedPool] = useState<LocationSeed[]>([]);
  const [tickMs, setTickMs] = useState(Date.now());

  const [media, setMedia] = useState<ProviderMedia[]>([]);
  const [metadata, setMetadata] = useState<ProviderMetadata | null>(null);
  const [mediaLoading, setMediaLoading] = useState(true);
  const [mediaError, setMediaError] = useState<string | null>(null);

  useEffect(() => {
    const pool = getClientSeedPool();
    const current = loadCurrentGame();

    setSeedPool(pool);

    if (!current) {
      router.replace('/');
      return;
    }

    if (current.status === 'completed') {
      router.replace('/results');
      return;
    }

    setGame(current);
    setIsReady(true);
  }, [router]);

  const locationMap = useMemo(() => getLocationByIdMap(seedPool), [seedPool]);
  const currentRound = game ? getCurrentRound(game) : null;
  const currentLocation = currentRound ? locationMap.get(currentRound.locationId) ?? null : null;

  const provider = useMemo(
    () => getProvider(game?.settings.provider ?? 'localMock'),
    [game?.settings.provider]
  );

  useEffect(() => {
    if (!currentLocation) {
      setMedia([]);
      setMetadata(null);
      setMediaLoading(false);
      setMediaError('Round location was not found in local dataset.');
      return;
    }

    let active = true;
    setMediaLoading(true);
    setMediaError(null);

    Promise.all([provider.getMedia(currentLocation), provider.getMetadata(currentLocation)])
      .then(([nextMedia, nextMetadata]) => {
        if (!active) {
          return;
        }
        setMedia(nextMedia);
        setMetadata(nextMetadata);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        const message = error instanceof Error ? error.message : 'Failed to load local media.';
        setMedia([]);
        setMetadata(null);
        setMediaError(message);
      })
      .finally(() => {
        if (active) {
          setMediaLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [currentLocation, provider]);

  useEffect(() => {
    if (!game || !game.settings.timerEnabled || game.status !== 'in_progress') {
      return;
    }

    const activeRound = getCurrentRound(game);
    if (activeRound.submitted) {
      return;
    }

    const interval = window.setInterval(() => {
      setTickMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [game]);

  const remainingSeconds = game ? getRemainingSeconds(game, new Date(tickMs)) : null;

  useEffect(() => {
    if (!game || !currentRound || currentRound.submitted) {
      return;
    }

    if (remainingSeconds !== 0) {
      return;
    }

    const submitted = submitCurrentRound(game, seedPool, new Date());
    setGame(submitted);
    saveCurrentGame(submitted);
  }, [remainingSeconds, game, currentRound, seedPool]);

  const handleGuessChange = useCallback((lat: number, lon: number) => {
    setGame((previous) => {
      if (!previous) {
        return previous;
      }

      const next = setCurrentRoundGuess(previous, lat, lon, new Date());
      saveCurrentGame(next);
      return next;
    });
  }, []);

  const handleSubmitGuess = useCallback(() => {
    setGame((previous) => {
      if (!previous) {
        return previous;
      }

      const next = submitCurrentRound(previous, seedPool, new Date());
      saveCurrentGame(next);
      return next;
    });
  }, [seedPool]);

  const handleContinue = useCallback(() => {
    setGame((previous) => {
      if (!previous) {
        return previous;
      }

      const next = moveToNextRound(previous, new Date());
      saveCurrentGame(next);

      if (next.status === 'completed') {
        const summary = summarizeGame(next, seedPool);
        const history = loadHistory();
        const merged = upsertHistory(history, summary);
        saveHistory(merged);
        router.push('/results');
      }

      return next;
    });
  }, [router, seedPool]);

  useEffect(() => {
    if (!currentRound || currentRound.submitted || !currentRound.guess) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        handleSubmitGuess();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentRound, handleSubmitGuess]);

  if (!isReady || !game || !currentRound || !currentLocation) {
    return <main className="mx-auto min-h-screen w-full max-w-6xl p-6">Loading game...</main>;
  }

  const isFinalRound = game.currentRoundIndex === game.rounds.length - 1;

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl space-y-4 p-4 pb-8 md:p-6">
      <GameHeader
        roundNumber={currentRound.roundNumber}
        totalRounds={game.rounds.length}
        totalScore={game.totalScore}
        timerEnabled={game.settings.timerEnabled}
        secondsLeft={remainingSeconds}
        seed={game.seed}
        latestDistance={currentRound.submitted ? currentRound.distanceMeters : undefined}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <StreetViewPanel
          media={media}
          metadata={metadata}
          movingAllowed={game.settings.movingAllowed}
          loading={mediaLoading}
          error={mediaError}
        />

        <GuessMap
          guess={currentRound.guess ? { lat: currentRound.guess.lat, lon: currentRound.guess.lon } : null}
          actual={currentRound.submitted ? { lat: currentLocation.lat, lon: currentLocation.lon } : null}
          reveal={currentRound.submitted}
          onGuessChange={(point) => handleGuessChange(point.lat, point.lon)}
        />
      </section>

      {!currentRound.submitted ? (
        <div className="world-card p-4">
          <GuessButton onClick={handleSubmitGuess} disabled={!currentRound.guess} />
          <p className="mt-2 text-center text-xs text-soft">
            Press Enter to submit once a marker is placed.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <RoundResultCard round={currentRound} location={currentLocation} />
          <button type="button" className="world-button-primary w-full py-3" onClick={handleContinue}>
            {isFinalRound ? 'View Final Results' : 'Continue to Next Round'}
          </button>
        </div>
      )}
    </main>
  );
}
