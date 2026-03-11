import { SeedMode } from '@/lib/types';

export function isoDateForSeed(dateInput: Date = new Date()): string {
  const year = dateInput.getFullYear();
  const month = `${dateInput.getMonth() + 1}`.padStart(2, '0');
  const day = `${dateInput.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function resolveSeed(seedMode: SeedMode, customSeed: string, now: Date = new Date()): string {
  if (seedMode === 'daily') {
    return `daily-${isoDateForSeed(now)}`;
  }

  if (seedMode === 'custom') {
    return customSeed.trim() || `custom-${isoDateForSeed(now)}`;
  }

  const randomFragment = Math.random().toString(36).slice(2, 10);
  return `random-${Date.now()}-${randomFragment}`;
}
