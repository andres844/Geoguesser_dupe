import { LocationSeed } from '@/lib/types';

const REQUIRED_KEYS: Array<keyof LocationSeed> = [
  'id',
  'title',
  'lat',
  'lon',
  'country',
  'region',
  'difficulty',
  'heading',
  'pitch',
  'zoom'
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseLocationImport(raw: string): LocationSeed[] {
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error('Expected a JSON array of location objects.');
  }

  const results: LocationSeed[] = [];

  for (const entry of parsed) {
    if (!isObject(entry)) {
      continue;
    }

    const missing = REQUIRED_KEYS.filter((key) => !(key in entry));
    if (missing.length > 0) {
      continue;
    }

    const record = entry as Partial<LocationSeed>;
    results.push({
      id: String(record.id),
      title: String(record.title),
      imagePath: record.imagePath ? String(record.imagePath) : undefined,
      imagePaths: Array.isArray(record.imagePaths)
        ? record.imagePaths.map((value) => String(value))
        : undefined,
      lat: Number(record.lat),
      lon: Number(record.lon),
      country: String(record.country),
      region: String(record.region),
      difficulty: record.difficulty as LocationSeed['difficulty'],
      heading: Number(record.heading),
      pitch: Number(record.pitch),
      zoom: Number(record.zoom),
      description: record.description ? String(record.description) : undefined
    });
  }

  if (results.length === 0) {
    throw new Error('No valid location entries were found in that file.');
  }

  return results;
}
