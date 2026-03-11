import { CompletedGameSummary } from '@/lib/types';
import { formatDistance } from '@/lib/scoring';

export function buildShareSummary(summary: CompletedGameSummary): string {
  const header = `WorldGuess Local | ${summary.totalScore} pts | ${summary.rounds} rounds`;
  const rows = summary.summaries.map(
    (item) =>
      `R${item.roundNumber}: ${item.score} pts (${formatDistance(item.distanceMeters)}) - ${item.locationCountry}`
  );

  return [header, ...rows, `Seed: ${summary.seed}`].join('\n');
}
