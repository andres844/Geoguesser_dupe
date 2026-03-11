import { LOCATION_SEEDS } from '@/data/locationSeeds';
import { LocationSeed, RegionMode } from '@/lib/types';

export function getSeedImagePaths(seed: LocationSeed): string[] {
  if (seed.imagePaths && seed.imagePaths.length > 0) {
    return seed.imagePaths;
  }

  if (seed.imagePath) {
    return [seed.imagePath];
  }

  return ['/rounds/placeholder.svg'];
}

export function filterLocationsByRegion(
  seeds: LocationSeed[],
  regionMode: RegionMode
): LocationSeed[] {
  if (regionMode === 'world') {
    return seeds;
  }

  return seeds.filter((seed) => seed.region === regionMode);
}

export function getLocationByIdMap(seeds: LocationSeed[] = LOCATION_SEEDS): Map<string, LocationSeed> {
  return new Map(seeds.map((seed) => [seed.id, seed]));
}
