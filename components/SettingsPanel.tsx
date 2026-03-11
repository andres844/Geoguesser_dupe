'use client';

import { ChangeEvent, useState } from 'react';
import { parseLocationImport } from '@/lib/importer';
import { GameSettings, LocationSeed, RegionMode } from '@/lib/types';

interface SettingsPanelProps {
  settings: GameSettings;
  onSettingsChange: (settings: GameSettings) => void;
  onPlay: () => void;
  onResetLocalProgress: () => void;
  onImportLocations: (seeds: LocationSeed[]) => void;
}

const regionOptions: Array<{ label: string; value: RegionMode }> = [
  { label: 'Worldwide', value: 'world' },
  { label: 'Americas', value: 'americas' },
  { label: 'Europe', value: 'europe' },
  { label: 'Africa', value: 'africa' },
  { label: 'Asia', value: 'asia' },
  { label: 'Oceania', value: 'oceania' }
];

function toNumber(value: string, fallback: number): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return fallback;
  }
  return numeric;
}

export function SettingsPanel({
  settings,
  onSettingsChange,
  onPlay,
  onResetLocalProgress,
  onImportLocations
}: SettingsPanelProps) {
  const [importMessage, setImportMessage] = useState<string | null>(null);

  const setField = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    onSettingsChange({
      ...settings,
      [key]: value
    });
  };

  const onImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const parsed = parseLocationImport(content);
      onImportLocations(parsed);
      setImportMessage(`Imported ${parsed.length} locations from ${file.name}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Import failed.';
      setImportMessage(message);
    }
  };

  return (
    <section className="world-card animate-rise p-5 md:p-6">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-soft">Settings</p>
        <h2 className="font-display text-3xl font-bold">WorldGuess Local</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-soft">Rounds</span>
          <input
            className="world-input"
            type="number"
            min={1}
            max={10}
            value={settings.rounds}
            onChange={(event) => setField('rounds', Math.max(1, Math.min(10, toNumber(event.target.value, 5))))}
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-soft">Timer Length (sec)</span>
          <input
            className="world-input"
            type="number"
            min={20}
            max={600}
            value={settings.timerLengthSec}
            disabled={!settings.timerEnabled}
            onChange={(event) =>
              setField('timerLengthSec', Math.max(20, Math.min(600, toNumber(event.target.value, 90))))
            }
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-soft">Region Mode (stub)</span>
          <select
            className="world-select"
            value={settings.regionMode}
            onChange={(event) => setField('regionMode', event.target.value as RegionMode)}
          >
            {regionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-soft">Round Seed Mode</span>
          <select
            className="world-select"
            value={settings.seedMode}
            onChange={(event) => setField('seedMode', event.target.value as GameSettings['seedMode'])}
          >
            <option value="random">Random</option>
            <option value="daily">Daily Challenge (Local Date)</option>
            <option value="custom">Custom Seed</option>
          </select>
        </label>
      </div>

      {settings.seedMode === 'custom' ? (
        <label className="mt-4 block text-sm">
          <span className="mb-1 block text-soft">Custom Seed</span>
          <input
            className="world-input"
            type="text"
            value={settings.customSeed}
            onChange={(event) => setField('customSeed', event.target.value)}
            placeholder="my-seed"
          />
        </label>
      ) : null}

      <div className="mt-4 grid gap-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.timerEnabled}
            onChange={(event) => setField('timerEnabled', event.target.checked)}
          />
          <span>Enable timer</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.movingAllowed}
            onChange={(event) => setField('movingAllowed', event.target.checked)}
          />
          <span>Allow panning in image viewer</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.countryStreakMode}
            onChange={(event) => setField('countryStreakMode', event.target.checked)}
          />
          <span>Country streak mode (scaffold)</span>
        </label>
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/20 p-3 text-sm">
        <p className="text-soft">Provider</p>
        <select
          className="world-select mt-2"
          value={settings.provider}
          onChange={(event) => setField('provider', event.target.value as GameSettings['provider'])}
        >
          <option value="localMock">LocalMockProvider (default)</option>
          <option value="googleStreetView" disabled>
            GoogleStreetViewProvider (future)
          </option>
          <option value="mapillary" disabled>
            MapillaryProvider (future)
          </option>
        </select>
      </div>

      <div className="mt-5 rounded-lg border border-dashed border-white/20 p-3 text-sm">
        <label className="world-button cursor-pointer text-xs">
          Import Locations JSON
          <input type="file" className="hidden" accept="application/json" onChange={onImportFile} />
        </label>
        <p className="mt-2 text-xs text-soft">
          Import an array of `LocationSeed` objects to extend your local round pool.
        </p>
        {importMessage ? <p className="mt-2 text-xs text-accent">{importMessage}</p> : null}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="button" className="world-button-primary" onClick={onPlay}>
          Play Solo
        </button>
        <button type="button" className="world-button" onClick={onResetLocalProgress}>
          Reset Local Progress
        </button>
      </div>
    </section>
  );
}
