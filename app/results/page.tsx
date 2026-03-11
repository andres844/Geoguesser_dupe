'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LocalHistoryPanel } from '@/components/LocalHistoryPanel';
import { ResultsSummary } from '@/components/ResultsSummary';
import { getClientSeedPool } from '@/lib/client-seeds';
import { summarizeGame, upsertHistory } from '@/lib/game-engine';
import { buildShareSummary } from '@/lib/share';
import {
  clearCurrentGame,
  loadCurrentGame,
  loadHistory,
  saveHistory
} from '@/lib/storage';
import { CompletedGameSummary, LocationSeed } from '@/lib/types';

export default function ResultsPage() {
  const router = useRouter();

  const [seedPool, setSeedPool] = useState<LocationSeed[]>([]);
  const [history, setHistory] = useState<CompletedGameSummary[]>([]);
  const [summary, setSummary] = useState<CompletedGameSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const pool = getClientSeedPool();
    const current = loadCurrentGame();
    const existingHistory = loadHistory();

    setSeedPool(pool);

    if (current?.status === 'completed') {
      const computed = summarizeGame(current, pool);
      const merged = upsertHistory(existingHistory, computed);
      saveHistory(merged);
      setHistory(merged);
      setSummary(merged.find((item) => item.gameId === computed.gameId) ?? computed);
    } else {
      setHistory(existingHistory);
      setSummary(existingHistory[0] ?? null);
    }

    setIsReady(true);
  }, []);

  const topScore = useMemo(() => {
    if (history.length === 0) {
      return 0;
    }

    return Math.max(...history.map((entry) => entry.totalScore));
  }, [history]);

  const handleCopyShare = async () => {
    if (!summary) {
      return;
    }

    const text = buildShareSummary(summary);

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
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

    saveHistory(next);
    setHistory(next);

    if (summary?.gameId === gameId) {
      const fresh = next.find((item) => item.gameId === gameId);
      if (fresh) {
        setSummary(fresh);
      }
    }
  };

  if (!isReady) {
    return <main className="mx-auto min-h-screen w-full max-w-6xl p-6">Loading results...</main>;
  }

  if (!summary) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center p-6 text-center">
        <h1 className="font-display text-3xl font-bold">No completed game found</h1>
        <p className="mt-3 text-soft">Start a solo game to generate local results.</p>
        <button type="button" className="world-button-primary mt-5" onClick={() => router.push('/')}>
          Back to Home
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl space-y-5 p-4 pb-10 md:p-7">
      <section className="world-card p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-soft">WorldGuess Local Results</p>
        <h1 className="font-display mt-1 text-3xl font-black">Game Complete</h1>
        <p className="mt-2 text-sm text-soft">
          Highest local score: {topScore.toLocaleString()} points | seed pool: {seedPool.length} locations
        </p>
      </section>

      <ResultsSummary summary={summary} onCopy={handleCopyShare} />

      {copied ? (
        <p className="rounded-lg border border-accent/50 bg-accent/10 px-3 py-2 text-sm text-accent">
          Share summary copied to clipboard.
        </p>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-3">
        <button type="button" className="world-button-primary" onClick={() => router.push('/')}>
          Play Again
        </button>
        <button
          type="button"
          className="world-button"
          onClick={() => {
            clearCurrentGame();
            router.push('/');
          }}
        >
          Reset Game
        </button>
        <button type="button" className="world-button" onClick={() => toggleFavorite(summary.gameId)}>
          {summary.favorite ? 'Unfavorite This Score' : 'Save as Favorite'}
        </button>
      </section>

      <LocalHistoryPanel history={history} onToggleFavorite={toggleFavorite} />
    </main>
  );
}
