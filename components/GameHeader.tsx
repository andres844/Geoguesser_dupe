import { formatDistance } from '@/lib/scoring';

interface GameHeaderProps {
  roundNumber: number;
  totalRounds: number;
  totalScore: number;
  seed: string;
  timerEnabled: boolean;
  secondsLeft: number | null;
  latestDistance?: number | null;
}

export function GameHeader({
  roundNumber,
  totalRounds,
  totalScore,
  seed,
  timerEnabled,
  secondsLeft,
  latestDistance
}: GameHeaderProps) {
  const progress = Math.round((roundNumber / totalRounds) * 100);

  return (
    <header className="world-card animate-rise p-4 md:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-soft">WorldGuess Local</p>
          <h1 className="font-display text-2xl font-bold">Round {roundNumber} / {totalRounds}</h1>
          <p className="world-muted text-sm">Seed: {seed}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
            <p className="text-soft">Total</p>
            <p className="text-lg font-semibold text-white">{totalScore.toLocaleString()} pts</p>
          </div>

          {timerEnabled ? (
            <div className="rounded-lg border border-gold/40 bg-gold/15 px-3 py-2">
              <p className="text-gold/80">Timer</p>
              <p className="text-lg font-semibold text-gold">{secondsLeft ?? 0}s</p>
            </div>
          ) : null}

          {latestDistance !== undefined ? (
            <div className="rounded-lg border border-accent/40 bg-accent/15 px-3 py-2">
              <p className="text-accent/80">Last Distance</p>
              <p className="text-lg font-semibold text-accent">{formatDistance(latestDistance)}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent to-gold transition-all duration-400"
          style={{ width: `${progress}%` }}
          aria-label="Round progress"
        />
      </div>
    </header>
  );
}
