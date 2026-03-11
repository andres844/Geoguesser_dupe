import { CompletedGameSummary } from '@/lib/types';
import { formatDistance } from '@/lib/scoring';

interface ResultsSummaryProps {
  summary: CompletedGameSummary;
  onCopy: () => void;
}

export function ResultsSummary({ summary, onCopy }: ResultsSummaryProps) {
  return (
    <section className="world-card animate-rise p-5 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-soft">Final Results</p>
          <h1 className="font-display text-3xl font-bold">{summary.totalScore.toLocaleString()} points</h1>
          <p className="world-muted mt-1 text-sm">
            {summary.rounds} rounds | Seed {summary.seed}
          </p>
        </div>

        <button type="button" className="world-button" onClick={onCopy}>
          Copy Share Summary
        </button>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-white/10">
        <table className="min-w-full border-collapse text-sm">
          <thead className="bg-black/30 text-soft">
            <tr>
              <th className="px-3 py-2 text-left">Round</th>
              <th className="px-3 py-2 text-left">Location</th>
              <th className="px-3 py-2 text-left">Distance</th>
              <th className="px-3 py-2 text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {summary.summaries.map((round) => (
              <tr key={round.roundNumber} className="border-t border-white/10">
                <td className="px-3 py-2">#{round.roundNumber}</td>
                <td className="px-3 py-2">
                  {round.locationTitle}
                  <span className="ml-2 text-soft">({round.locationCountry})</span>
                </td>
                <td className="px-3 py-2">{formatDistance(round.distanceMeters)}</td>
                <td className="px-3 py-2 text-right font-semibold">{round.score.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
