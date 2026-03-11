'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LocalHistoryPanel } from '@/components/LocalHistoryPanel';
import { SettingsPanel } from '@/components/SettingsPanel';
import { DEFAULT_SETTINGS } from '@/lib/constants';
import { getClientSeedPool } from '@/lib/client-seeds';
import { resolveSeed } from '@/lib/date';
import { createGameState } from '@/lib/game-engine';
import {
  clearAllLocalProgress,
  loadCurrentGame,
  loadHistory,
  loadImportedLocations,
  loadSettings,
  saveCurrentGame,
  saveHistory,
  saveImportedLocations,
  saveSettings
} from '@/lib/storage';
import { CompletedGameSummary, GameSettings, LocationSeed } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();

  const [isReady, setIsReady] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<CompletedGameSummary[]>([]);
  const [hasInProgress, setHasInProgress] = useState(false);
  const [importedCount, setImportedCount] = useState(0);

  useEffect(() => {
    const nextSettings = loadSettings();
    const nextHistory = loadHistory();
    const current = loadCurrentGame();
    const imported = loadImportedLocations();

    setSettings(nextSettings);
    setHistory(nextHistory);
    setHasInProgress(Boolean(current && current.status === 'in_progress'));
    setImportedCount(imported.length);
    setIsReady(true);
  }, []);

  const handleSettingsChange = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handlePlay = () => {
    const seed = resolveSeed(settings.seedMode, settings.customSeed, new Date());
    const pool = getClientSeedPool();
    const game = createGameState(settings, seed, pool, new Date());

    saveCurrentGame(game);
    saveSettings(settings);
    router.push('/play');
  };

  const handleImportLocations = (seeds: LocationSeed[]) => {
    const existing = loadImportedLocations();
    const merged = new Map<string, LocationSeed>();

    for (const seed of [...existing, ...seeds]) {
      merged.set(seed.id, seed);
    }

    const next = Array.from(merged.values());
    saveImportedLocations(next);
    setImportedCount(next.length);
  };

  const handleReset = () => {
    clearAllLocalProgress();
    saveHistory([]);
    setHistory([]);
    setHasInProgress(false);
  };

  const toggleFavorite = (gameId: string) => {
    const next = history.map((item) =>
      item.gameId === gameId
        ? {
            ...item,
            favorite: !item.favorite
          }
        : item
    );

    setHistory(next);
    saveHistory(next);
  };

  if (!isReady) {
    return <main className="mx-auto min-h-screen w-full max-w-5xl p-6">Loading WorldGuess Local...</main>;
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl space-y-6 p-4 pb-10 pt-6 md:p-8">
      <section className="animate-rise rounded-2xl border border-white/10 bg-black/20 p-5 md:p-7">
        <p className="text-xs uppercase tracking-[0.2em] text-soft">Local-Only MVP</p>
        <h1 className="font-display text-4xl font-black">WorldGuess Local</h1>
        <p className="mt-2 max-w-2xl text-sm text-soft">
          Play solo geography rounds fully on localhost using local image assets and localStorage state. No auth,
          no hosted database, no paid APIs required.
        </p>
        <p className="mt-3 text-xs text-soft">Imported local locations: {importedCount}</p>

        {hasInProgress ? (
          <button
            type="button"
            className="world-button-primary mt-4"
            onClick={() => router.push('/play')}
          >
            Resume In-Progress Game
          </button>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
        <SettingsPanel
          settings={settings}
          onSettingsChange={handleSettingsChange}
          onPlay={handlePlay}
          onResetLocalProgress={handleReset}
          onImportLocations={handleImportLocations}
        />

        <LocalHistoryPanel history={history} onToggleFavorite={toggleFavorite} />
      </div>
    </main>
  );
}
