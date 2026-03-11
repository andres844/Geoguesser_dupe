import { CompletedGameSummary } from '@/lib/types';

interface LocalHistoryPanelProps {
  history: CompletedGameSummary[];
  onToggleFavorite?: (gameId: string) => void;
}

function formatDate(dateIso: string): string {
  const date = new Date(dateIso);
  return date.toLocaleString();
}

export function LocalHistoryPanel({ history, onToggleFavorite }: LocalHistoryPanelProps) {
  if (history.length === 0) {
    return (
      <aside className="world-card p-4">
        <p className="font-display text-lg font-semibold">Local History</p>
        <p className="world-muted mt-2 text-sm">No completed games yet.</p>
      </aside>
    );
  }

  return (
    <aside className="world-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-lg font-semibold">Local History</p>
        <span className="text-xs text-soft">{history.length} saved</span>
      </div>

      <ul className="space-y-2">
        {history.slice(0, 6).map((item) => (
          <li
            key={item.gameId}
            className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-white">{item.totalScore.toLocaleString()} pts</p>
                <p className="text-xs text-soft">{formatDate(item.completedAt)}</p>
                <p className="text-xs text-soft">Seed: {item.seed}</p>
              </div>

              {onToggleFavorite ? (
                <button
                  type="button"
                  className="world-button px-3 py-1 text-xs"
                  onClick={() => onToggleFavorite(item.gameId)}
                >
                  {item.favorite ? 'Unfavorite' : 'Favorite'}
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
