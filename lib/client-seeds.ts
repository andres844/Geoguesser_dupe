import { LOCATION_SEEDS } from '@/data/locationSeeds';
import { loadImportedLocations } from '@/lib/storage';
import { LocationSeed } from '@/lib/types';

export function getClientSeedPool(): LocationSeed[] {
  const imported = loadImportedLocations();

  if (imported.length === 0) {
    return LOCATION_SEEDS;
  }

  const byId = new Map<string, LocationSeed>();

  for (const seed of [...LOCATION_SEEDS, ...imported]) {
    byId.set(seed.id, seed);
  }

  return Array.from(byId.values());
}
