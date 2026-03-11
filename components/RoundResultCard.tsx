import { LocationSeed, RoundState } from '@/lib/types';
import { formatDistance } from '@/lib/scoring';

interface RoundResultCardProps {
  round: RoundState;
  location: LocationSeed;
}

export function RoundResultCard({ round, location }: RoundResultCardProps) {
  return (
    <section className="world-card animate-rise p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.17em] text-soft">Round Result</p>
          <h2 className="font-display text-xl font-semibold">{location.title}</h2>
          <p className="text-sm text-soft">
            {location.country} - {location.region}
          </p>
        </div>
        <div className="rounded-lg border border-gold/40 bg-gold/15 px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-[0.1em] text-gold/80">Score</p>
          <p className="text-2xl font-bold text-gold">{round.roundScore.toLocaleString()}</p>
        </div>
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-black/20 p-3">
          <dt className="text-soft">Distance</dt>
          <dd className="text-base font-semibold text-white">{formatDistance(round.distanceMeters)}</dd>
        </div>

        <div className="rounded-lg border border-white/10 bg-black/20 p-3">
          <dt className="text-soft">True Coordinates</dt>
          <dd className="text-base font-semibold text-white">
            {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
          </dd>
        </div>

        <div className="rounded-lg border border-white/10 bg-black/20 p-3 sm:col-span-2">
          <dt className="text-soft">Guess</dt>
          <dd className="text-base font-semibold text-white">
            {round.guess
              ? `${round.guess.lat.toFixed(4)}, ${round.guess.lon.toFixed(4)}`
              : 'No marker placed'}
          </dd>
        </div>
      </dl>
    </section>
  );
}
