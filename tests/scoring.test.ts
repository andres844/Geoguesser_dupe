import { describe, expect, it } from 'vitest';
import { formatDistance, haversineDistance, scoreFromDistance } from '@/lib/scoring';

describe('scoring utilities', () => {
  it('returns zero distance for identical coordinates', () => {
    const distance = haversineDistance(37.7749, -122.4194, 37.7749, -122.4194);
    expect(distance).toBeCloseTo(0, 6);
  });

  it('calculates known approximate distance between Paris and London', () => {
    const distance = haversineDistance(48.8566, 2.3522, 51.5074, -0.1278);
    expect(distance / 1000).toBeCloseTo(344, 0);
  });

  it('decays score as distance increases', () => {
    const perfect = scoreFromDistance(0);
    const near = scoreFromDistance(10_000);
    const far = scoreFromDistance(8_000_000);

    expect(perfect).toBe(5000);
    expect(near).toBeLessThan(perfect);
    expect(far).toBeLessThan(near);
    expect(far).toBeGreaterThanOrEqual(0);
  });

  it('formats distances in meters and kilometers', () => {
    expect(formatDistance(850)).toBe('850 m');
    expect(formatDistance(12850)).toBe('12.8 km');
    expect(formatDistance(null)).toBe('No guess');
  });
});
